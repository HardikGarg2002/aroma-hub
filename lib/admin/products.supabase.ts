import "server-only";

import { supabaseAdmin } from "@/lib/supabase/admin";
import type { AdminProduct, AdminProductInput, AdminVariant, StockLevel } from "@/types/admin";
import { GalleryUnavailableError } from "./product-errors";

/**
 * Supabase-backed product store. Mirrors the function signatures in
 * products.mock.ts exactly; products.ts picks between them.
 */

const TABLE = "products";
const JOIN = "product_collections";
const VARIANTS = "product_variants";

/**
 * Single literal, not a concatenation: the SDK statically parses this string.
 * The trailing embed pulls each product's collections through the join table
 * in the same round trip, so listing products stays one query.
 *
 * `*` rather than named columns, so reads keep working on a database that
 * hasn't had 0008_product_gallery.sql run yet.
 */
const COLUMNS =
  "*, product_collections(collections(id, name)), product_tags(tag_id), product_variants(id, size, price, mrp, stock_quantity, is_active)" as const;

/** A row as selected by COLUMNS, before the embeds are flattened. */
type Row = Omit<AdminProduct, "variants" | "collection_ids" | "collection_names" | "tag_ids"> & {
  product_tags: { tag_id: string }[] | null;
  product_collections: { collections: { id: string; name: string } | null }[] | null;
  product_variants:
    | (Omit<AdminVariant, "price" | "mrp"> & {
        price: number | string;
        mrp: number | string;
      })[]
    | null;
};

function toProduct(row: Row): AdminProduct {
  const { product_collections, product_variants, product_tags, ...rest } = row;

  const collections = (product_collections ?? [])
    .map((m) => m.collections)
    .filter((c): c is { id: string; name: string } => c !== null)
    .sort((a, b) => a.name.localeCompare(b.name));

  // Cheapest first, so "from $X" and the list column read naturally.
  const variants = (product_variants ?? [])
    .map((v) => ({
      ...v,
      price: Number(v.price),
      mrp: Number(v.mrp),
    }))
    .sort((a, b) => a.price - b.price);

  return {
    ...rest,
    // Null-safe in case a row predates 0006_merchandising.sql's defaults.
    notes_top: rest.notes_top ?? [],
    notes_heart: rest.notes_heart ?? [],
    notes_base: rest.notes_base ?? [],
    // Absent until 0008_product_gallery.sql has been run.
    gallery_urls: rest.gallery_urls ?? [],
    is_bestseller: rest.is_bestseller ?? false,
    variants,
    collection_ids: collections.map((c) => c.id),
    tag_ids: (product_tags ?? []).map((t) => t.tag_id),
    collection_names: collections.map((c) => c.name),
  };
}

/**
 * Make `variants` exactly the product's sizes. Rows are matched by size, so an
 * edited price updates in place and a removed size is deleted -- which cascades
 * nothing, since orders snapshot their line items.
 */
/** Make `tagIds` exactly the product's tags. */
async function writeTags(productId: string, tagIds: string[]) {
  const db = supabaseAdmin();

  let remove = db.from("product_tags").delete().eq("product_id", productId);
  if (tagIds.length) remove = remove.not("tag_id", "in", `(${tagIds.join(",")})`);
  const { error: removeError } = await remove;
  if (removeError) throw new Error(`Failed to update tags: ${removeError.message}`);

  if (!tagIds.length) return;
  const { error } = await db
    .from("product_tags")
    .upsert(
      tagIds.map((tag_id) => ({ product_id: productId, tag_id })),
      { onConflict: "product_id,tag_id", ignoreDuplicates: true },
    );
  if (error) throw new Error(`Failed to update tags: ${error.message}`);
}

async function writeVariants(productId: string, variants: AdminProductInput["variants"]) {
  const db = supabaseAdmin();
  const sizes = variants.map((v) => v.size);

  let remove = db.from(VARIANTS).delete().eq("product_id", productId);
  if (sizes.length) {
    remove = remove.not("size", "in", `(${sizes.map((s) => `"${s}"`).join(",")})`);
  }
  const { error: removeError } = await remove;
  if (removeError) throw new Error(`Failed to update sizes: ${removeError.message}`);

  if (!sizes.length) return;

  const { error: upsertError } = await db.from(VARIANTS).upsert(
    variants.map((v) => ({
      product_id: productId,
      size: v.size,
      price: v.price,
      mrp: v.mrp,
      stock_quantity: v.stock_quantity,
      is_active: v.is_active,
    })),
    { onConflict: "product_id,size" },
  );
  if (upsertError) throw new Error(`Failed to update sizes: ${upsertError.message}`);
}

export async function listProducts(): Promise<AdminProduct[]> {
  const { data, error } = await supabaseAdmin()
    .from(TABLE)
    .select(COLUMNS)
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Failed to list products: ${error.message}`);
  return (data as unknown as Row[]).map(toProduct);
}

export async function getProduct(id: string): Promise<AdminProduct | null> {
  const { data, error } = await supabaseAdmin()
    .from(TABLE)
    .select(COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(`Failed to load product: ${error.message}`);
  return data ? toProduct(data as unknown as Row) : null;
}

/** Which of these products still exist, in one query. */
export async function findExistingProductIds(ids: string[]): Promise<Set<string>> {
  if (!ids.length) return new Set();
  const { data, error } = await supabaseAdmin()
    .from(TABLE)
    .select("id")
    .in("id", [...new Set(ids)]);

  if (error) throw new Error(`Failed to look up products: ${error.message}`);
  return new Set(data.map((p) => p.id));
}

/** Current stock for every size of the given products. */
export async function listStock(productIds: string[]): Promise<StockLevel[]> {
  if (!productIds.length) return [];
  const { data, error } = await supabaseAdmin()
    .from(VARIANTS)
    .select("product_id, size, stock_quantity")
    .in("product_id", productIds);

  if (error) throw new Error(`Failed to check stock: ${error.message}`);
  return data;
}

export async function isProductCodeTaken(code: string, exceptId?: string) {
  let query = supabaseAdmin()
    .from(TABLE)
    .select("id", { count: "exact", head: true })
    .ilike("product_code", code);

  if (exceptId) query = query.neq("id", exceptId);

  const { count, error } = await query;
  if (error) throw new Error(`Failed to check product code: ${error.message}`);
  return (count ?? 0) > 0;
}

/**
 * Make `ids` exactly the rows matching `keep` in the join table: rows outside
 * the list are deleted, listed ones inserted if missing. Shared by the two
 * directions of membership editing below.
 */
async function syncMemberships(
  keep: { column: "product_id" | "collection_id"; value: string },
  otherColumn: "product_id" | "collection_id",
  ids: string[],
  failure: string,
) {
  const db = supabaseAdmin();

  let remove = db.from(JOIN).delete().eq(keep.column, keep.value);
  if (ids.length) remove = remove.not(otherColumn, "in", `(${ids.join(",")})`);

  const { error: removeError } = await remove;
  if (removeError) throw new Error(`${failure}: ${removeError.message}`);

  if (!ids.length) return;

  const rows = ids.map((id) =>
    keep.column === "product_id"
      ? { product_id: keep.value, collection_id: id }
      : { product_id: id, collection_id: keep.value },
  );

  const { error: addError } = await db
    .from(JOIN)
    .upsert(rows, { onConflict: "product_id,collection_id", ignoreDuplicates: true });

  if (addError) throw new Error(`${failure}: ${addError.message}`);
}

type ProductColumns = Omit<AdminProductInput, "collection_ids" | "variants" | "tag_ids">;

/**
 * Run a products write. If gallery_urls doesn't exist yet (0008 not run), a
 * product without extra images is saved without that column; one with extra
 * images fails before anything is written, rather than silently losing them.
 */
async function writeProductRow<R extends { error: { code: string; message: string } | null }>(
  columns: ProductColumns,
  write: (columns: ProductColumns) => PromiseLike<R>,
): Promise<R> {
  const result = await write(columns);
  // PGRST204: column not found in the API's schema.
  if (result.error?.code !== "PGRST204" || !result.error.message.includes("gallery_urls")) return result;

  if (columns.gallery_urls.length) throw new GalleryUnavailableError();
  const { gallery_urls: _missing, ...rest } = columns;
  void _missing;
  return write(rest as ProductColumns);
}

export async function createProduct(input: AdminProductInput): Promise<AdminProduct> {
  const { collection_ids, variants, tag_ids, ...columns } = input;

  const { data, error } = await writeProductRow(columns, (row) =>
    supabaseAdmin().from(TABLE).insert(row).select("id").single(),
  );

  if (error) throw new Error(`Failed to create product: ${error.message}`);

  await writeVariants(data.id, variants);
  await writeTags(data.id, tag_ids);
  await syncMemberships(
    { column: "product_id", value: data.id },
    "collection_id",
    collection_ids,
    "Failed to set product collections",
  );

  const created = await getProduct(data.id);
  if (!created) throw new Error("Product vanished immediately after creation");
  return created;
}

export async function updateProduct(
  id: string,
  input: AdminProductInput,
): Promise<AdminProduct | null> {
  const { collection_ids, variants, tag_ids, ...columns } = input;

  const { data, error } = await writeProductRow(columns, (row) =>
    supabaseAdmin().from(TABLE).update(row).eq("id", id).select("id").maybeSingle(),
  );

  if (error) throw new Error(`Failed to update product: ${error.message}`);
  if (!data) return null;

  await writeVariants(id, variants);
  await writeTags(id, tag_ids);
  await syncMemberships(
    { column: "product_id", value: id },
    "collection_id",
    collection_ids,
    "Failed to set product collections",
  );

  return getProduct(id);
}

/** False if the product no longer exists. */
export async function setProductActive(id: string, isActive: boolean): Promise<boolean> {
  const { data, error } = await supabaseAdmin()
    .from(TABLE)
    .update({ is_active: isActive })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) throw new Error(`Failed to update product: ${error.message}`);
  return data !== null;
}

/**
 * Make `productIds` exactly the members of `collectionId`. Products dropped
 * from the list keep whatever other collections they are in -- membership is
 * many-to-many now, so this only touches rows for this collection.
 */
export async function setCollectionMembers(collectionId: string, productIds: string[]) {
  await syncMemberships(
    { column: "collection_id", value: collectionId },
    "product_id",
    productIds,
    "Failed to update collection members",
  );
}
