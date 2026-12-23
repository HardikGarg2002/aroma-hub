"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { AdminCouponInput } from "@/types/admin";
import { normalizeCouponCode } from "@/lib/coupons";
import { requireAdmin } from "./auth";
import { createCoupon, isCouponCodeTaken, setCouponActive, updateCoupon } from "./coupons";
import { CURRENCIES } from "./products";

export type CouponFormValues = Record<keyof AdminCouponInput, string>;

export type CouponFormState =
  | {
      errors: Partial<Record<keyof AdminCouponInput | "form", string>>;
      /** Echoed back so the form keeps what was typed after a failed save. */
      values: CouponFormValues;
    }
  | undefined;

const CODE = /^[A-Z0-9_-]{3,24}$/;

export async function saveCoupon(_prev: CouponFormState, formData: FormData): Promise<CouponFormState> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "") || undefined;
  const text = (key: string) => String(formData.get(key) ?? "").trim();

  const values: CouponFormValues = {
    code: normalizeCouponCode(text("code")),
    description: text("description"),
    discount_type: text("discount_type") === "percent" ? "percent" : "amount",
    discount_amount: text("discount_amount"),
    max_discount: text("max_discount"),
    min_cart_value: text("min_cart_value") || "0",
    currency: text("currency"),
    is_active: formData.get("is_active") === "on" ? "true" : "false",
  };

  const errors: NonNullable<CouponFormState>["errors"] = {};
  const percent = values.discount_type === "percent";
  const discount = Number(values.discount_amount);
  const minimum = Number(values.min_cart_value);
  // Blank = no cap. Ignored (and saved as null) for flat-amount coupons.
  const cap = percent && values.max_discount ? Number(values.max_discount) : null;

  if (!values.code) errors.code = "Code is required.";
  else if (!CODE.test(values.code)) errors.code = "3–24 characters: letters, numbers, - or _.";
  else if (await isCouponCodeTaken(values.code, id)) errors.code = "Another coupon already uses this code.";

  if (!values.discount_amount) errors.discount_amount = "Discount is required.";
  else if (!Number.isFinite(discount) || discount <= 0) {
    errors.discount_amount = percent ? "Enter a percentage greater than 0." : "Enter an amount greater than 0.";
  } else if (percent && discount >= 100) {
    errors.discount_amount = "A percentage must be under 100: 100% would make orders free.";
  }

  if (cap !== null && (!Number.isFinite(cap) || cap <= 0)) {
    errors.max_discount = "Enter an amount greater than 0, or leave blank for no cap.";
  }

  if (!Number.isFinite(minimum) || minimum < 0) errors.min_cart_value = "Enter 0 or more.";
  // A flat discount at or above the minimum would make qualifying carts free.
  // A percentage is under 100, so it needs no such check. Either way checkout
  // refuses a coupon that would cover the whole cart (evaluateCoupon).
  else if (!percent && !errors.discount_amount && minimum > 0 && discount >= minimum) {
    errors.min_cart_value = "Must be more than the discount, or 0 for no minimum.";
  }

  if (!(CURRENCIES as readonly string[]).includes(values.currency)) errors.currency = "Choose a currency.";

  if (Object.keys(errors).length > 0) return { errors, values };

  const input: AdminCouponInput = {
    code: values.code,
    description: values.description || null,
    discount_type: percent ? "percent" : "amount",
    discount_amount: Math.round(discount * 100) / 100,
    max_discount: cap === null ? null : Math.round(cap * 100) / 100,
    min_cart_value: Math.round(minimum * 100) / 100,
    currency: values.currency,
    is_active: values.is_active === "true",
  };

  if (id) {
    if (!(await updateCoupon(id, input))) return { errors: { form: "This coupon no longer exists." }, values };
  } else {
    await createCoupon(input);
  }

  revalidatePath("/admin/coupons");
  redirect("/admin/coupons");
}

/** Quick status switch from the coupons table. */
export async function toggleCouponActive(id: string, isActive: boolean) {
  await requireAdmin();
  if (!(await setCouponActive(id, isActive))) throw new Error("Coupon not found.");
  revalidatePath("/admin/coupons");
}
