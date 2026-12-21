"use server";

import { revalidatePath, updateTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/cache-tags";
import { redirect } from "next/navigation";
import type { AdminProductInput, AdminVariantInput } from "@/types/admin";
import { requireAdmin } from "./auth";
import { GalleryUnavailableError } from "./product-errors";
import { MAX_PRODUCT_IMAGES, isImageUrl } from "./upload-config";
import { createProduct, isProductCodeTaken, setProductActive, updateProduct } from "./products";
import { listTagGroups, listTags } from "./tags";

/** One size row as typed into the form, before validation. */
export type VariantFormValues = {
  id?: string;
  size: string;
  /** Selling price. */
  price: string;
  /** MRP; blank = same as the selling price (no discount). */
  mrp: string;
  stock_quantity: string;
  is_active: boolean;
};

export type ProductFormValues = Record<
  Exclude<keyof AdminProductInput, "variants" | "collection_ids" | "tag_ids" | "image_url" | "gallery_urls">,
  string
> & {
  /** Selected tags across all groups; posted as hidden inputs. */
  tag_ids: string[];
  /** Every image in display order; the first is the cover. */
  image_urls: string[];
  /** One row per purchasable size, each with its own price. */
  variants: VariantFormValues[];
  /** Several collections per product; the form posts one value per checkbox. */
  collection_ids: string[];
};

export type ProductFormState =
  | {
      errors: Partial<Record<keyof AdminProductInput | "form", string>>;
      /** Echoed back so the form keeps what was typed after a failed save. */
      values: ProductFormValues;
    }
  | undefined;

/** Parse the parallel variant_* field arrays the form posts into rows. */
function readVariants(formData: FormData): VariantFormValues[] {
  const ids = formData.getAll("variant_id").map(String);
  const sizes = formData.getAll("variant_size").map((v) => String(v).trim());
  const prices = formData.getAll("variant_price").map((v) => String(v).trim());
  const mrps = formData.getAll("variant_mrp").map((v) => String(v).trim());
  const stock = formData.getAll("variant_stock").map((v) => String(v).trim());
  // Checkboxes only post when checked, so actives carries the row indices.
  const actives = new Set(formData.getAll("variant_active").map(String));

  return sizes
    .map((size, i) => ({
      id: ids[i] || undefined,
      size,
      price: prices[i] ?? "",
      mrp: mrps[i] ?? "",
      stock_quantity: stock[i] ?? "0",
      is_active: actives.has(String(i)),
    }))
    .filter((v) => v.size || v.price);
}

/** First problem with the size rows, or undefined when they are all valid. */
function variantsError(variants: VariantFormValues[]): string | undefined {
  if (variants.length === 0) return "Add at least one size.";

  const seen = new Set<string>();
  for (const v of variants) {
    if (!v.size) return "Every size needs a name.";
    const key = v.size.toLowerCase();
    if (seen.has(key)) return `"${v.size}" is listed twice.`;
    seen.add(key);

    const price = Number(v.price);
    if (!v.price) return `Enter a price for ${v.size}.`;
    if (!Number.isFinite(price) || price < 0) return `Enter a valid price for ${v.size}.`;

    if (v.mrp) {
      const mrp = Number(v.mrp);
      if (!Number.isFinite(mrp) || mrp < 0) return `Enter a valid MRP for ${v.size}.`;
      if (mrp < price) return `MRP for ${v.size} can't be lower than its selling price.`;
    }

    const stock = Number(v.stock_quantity);
    if (!Number.isInteger(stock) || stock < 0) return `Enter a whole stock count for ${v.size}.`;
  }

  if (!variants.some((v) => v.is_active)) return "At least one size must be active.";
  return undefined;
}

/** Form string -> amount rounded to cents. */
const toMoney = (raw: string) => Math.round(Number(raw) * 100) / 100;

function toVariant(v: VariantFormValues): AdminVariantInput {
  return {
    id: v.id,
    size: v.size,
    price: toMoney(v.price),
    // Blank MRP means selling at MRP.
    mrp: toMoney(v.mrp || v.price),
    stock_quantity: Number(v.stock_quantity),
    is_active: v.is_active,
  };
}

/** Unknown tags, or two tags in a one-per-product group (e.g. Men and Women). */
async function tagsError(tagIds: string[]): Promise<string | undefined> {
  if (tagIds.length === 0) return undefined;
  const [groups, tags] = await Promise.all([listTagGroups(), listTags()]);
  const byId = new Map(tags.map((t) => [t.id, t]));
  if (tagIds.some((id) => !byId.has(id))) return "A selected tag no longer exists. Reload and try again.";

  for (const g of groups) {
    if (g.selection !== "single") continue;
    if (tagIds.filter((id) => byId.get(id)?.group_id === g.id).length > 1) return `Pick one ${g.name} only.`;
  }
  return undefined;
}

/** "Bergamot, Pink pepper" (or one per line) -> ["Bergamot", "Pink pepper"]. */
function parseNotes(raw: string): string[] {
  const seen = new Set<string>();
  return raw
    .split(/[,\n]/)
    .map((n) => n.trim().replace(/\s+/g, " "))
    .filter((n) => {
      const key = n.toLowerCase();
      if (!n || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 12);
}

export async function saveProduct(_prev: ProductFormState, formData: FormData): Promise<ProductFormState> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "") || undefined;
  const text = (key: string) => String(formData.get(key) ?? "").trim();

  const values: ProductFormValues = {
    product_code: text("product_code"),
    name: text("name"),
    inspired_by: text("inspired_by"),
    description: text("description"),
    currency: text("currency"),
    variants: readVariants(formData),
    collection_ids: [...new Set(formData.getAll("collection_ids").map((s) => String(s).trim()).filter(Boolean))],
    tag_ids: [...new Set(formData.getAll("tag_ids").map((s) => String(s).trim()).filter(Boolean))],
    image_urls: [...new Set(formData.getAll("image_urls").map((s) => String(s).trim()).filter(Boolean))],
    notes_top: text("notes_top"),
    notes_heart: text("notes_heart"),
    notes_base: text("notes_base"),
    is_bestseller: formData.get("is_bestseller") === "on" ? "true" : "false",
    is_active: formData.get("is_active") === "on" ? "true" : "false",
  };

  const errors: NonNullable<ProductFormState>["errors"] = {};

  if (!values.product_code) errors.product_code = "Product code is required.";
  else if (await isProductCodeTaken(values.product_code, id)) errors.product_code = "This code is already used by another product.";
  if (!values.name) errors.name = "Name is required.";
  if (!/^[A-Z]{3}$/.test(values.currency)) errors.currency = "Choose a currency.";
  errors.variants = variantsError(values.variants);
  if (!errors.variants) delete errors.variants;
  const tagError = await tagsError(values.tag_ids);
  if (tagError) errors.tag_ids = tagError;
  if (!values.image_urls.every(isImageUrl)) errors.image_url = "Every image must be an http(s) URL.";
  else if (values.image_urls.length > MAX_PRODUCT_IMAGES) errors.image_url = `Use up to ${MAX_PRODUCT_IMAGES} images.`;

  if (Object.keys(errors).length > 0) return { errors, values };

  const input: AdminProductInput = {
    product_code: values.product_code,
    name: values.name,
    inspired_by: values.inspired_by || null,
    description: values.description || null,
    currency: values.currency,
    variants: values.variants.map(toVariant),
    collection_ids: values.collection_ids,
    tag_ids: values.tag_ids,
    image_url: values.image_urls[0] ?? null,
    gallery_urls: values.image_urls.slice(1),
    notes_top: parseNotes(values.notes_top),
    notes_heart: parseNotes(values.notes_heart),
    notes_base: parseNotes(values.notes_base),
    is_bestseller: values.is_bestseller === "true",
    is_active: values.is_active === "true",
  };

  try {
    if (id) {
      const updated = await updateProduct(id, input);
      if (!updated) return { errors: { form: "This product no longer exists." }, values };
    } else {
      await createProduct(input);
    }
  } catch (error) {
    if (error instanceof GalleryUnavailableError) return { errors: { image_url: error.message }, values };
    throw error;
  }

  // Storefront reads are cached (`use cache`); expire them so this change shows at once.
  updateTag(CATALOG_TAG);
  revalidatePath("/admin/products");
  revalidatePath("/collections");
  revalidatePath("/collections/[slug]", "page");
  revalidatePath("/shop");
  revalidatePath("/products/[id]", "page");
  revalidatePath("/");
  redirect("/admin/products");
}

/** Quick status switch from the products table. */
export async function toggleProductActive(id: string, isActive: boolean) {
  await requireAdmin();
  if (!(await setProductActive(id, isActive))) throw new Error("Product not found.");
  // Storefront reads are cached (`use cache`); expire them so this change shows at once.
  updateTag(CATALOG_TAG);
  revalidatePath("/admin/products");
  revalidatePath("/collections");
  revalidatePath("/collections/[slug]", "page");
  revalidatePath("/shop");
  revalidatePath("/products/[id]", "page");
  revalidatePath("/");
}
