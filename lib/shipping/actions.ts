"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { SHIPPING_TAG } from "@/lib/cache-tags";
import { isProvinceCode } from "@/lib/checkout/pricing";
import type { ShippingRules } from "@/types/shipping";
import { writeShippingRules } from "./store";

export type ShippingFormValues = Record<keyof ShippingRules, string>;

export type ShippingFormState =
  | {
      errors: Partial<Record<keyof ShippingRules | "form", string>>;
      /** Echoed back so the form keeps what was typed after a failed save. */
      values: ShippingFormValues;
      saved?: false;
    }
  | { saved: true; values: ShippingFormValues; errors?: undefined }
  | undefined;

/** Largest amount each field accepts, as a guard against typos. */
const MAX = { local_rate: 500, standard_rate: 500, free_from: 100_000 } as const;

export async function saveShippingRules(_prev: ShippingFormState, formData: FormData): Promise<ShippingFormState> {
  await requireAdmin();

  const text = (key: string) => String(formData.get(key) ?? "").trim();
  const values: ShippingFormValues = {
    local_province: text("local_province"),
    local_rate: text("local_rate").replace(/^\$/, ""),
    standard_rate: text("standard_rate").replace(/^\$/, ""),
    free_from: text("free_from").replace(/^\$/, ""),
  };

  const errors: NonNullable<ShippingFormState>["errors"] = {};
  if (values.local_province && !isProvinceCode(values.local_province)) {
    errors.local_province = "Choose a province from the list.";
  }

  const amounts = {} as Record<keyof typeof MAX, number>;
  for (const key of Object.keys(MAX) as (keyof typeof MAX)[]) {
    const n = values[key] === "" ? NaN : Number(values[key]);
    if (!Number.isFinite(n) || n < 0 || n > MAX[key]) errors[key] = `Enter an amount from 0 to ${MAX[key]}.`;
    amounts[key] = Math.round(n * 100) / 100;
  }

  if (Object.keys(errors).length > 0) return { errors, values };

  const rules: ShippingRules = { local_province: values.local_province, ...amounts };
  try {
    await writeShippingRules(rules);
  } catch (error) {
    console.error("[shipping] save failed:", error);
    return {
      errors: { form: "Couldn't save. If this is the first time, run supabase/migrations/0012_shipping.sql." },
      values,
    };
  }

  // Checkout quotes and storefront copy read these through `use cache`.
  updateTag(SHIPPING_TAG);
  revalidatePath("/", "layout");
  return { saved: true, values: toFormValues(rules) };
}

function toFormValues(rules: ShippingRules): ShippingFormValues {
  return {
    local_province: rules.local_province,
    local_rate: String(rules.local_rate),
    standard_rate: String(rules.standard_rate),
    free_from: String(rules.free_from),
  };
}
