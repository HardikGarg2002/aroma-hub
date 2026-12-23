import type { AdminCoupon } from "@/types/admin";
import { formatMoney } from "@/lib/admin/format";

/** Codes are case-insensitive for customers; stored and compared uppercase. */
export const normalizeCouponCode = (code: string) => code.trim().toUpperCase();

export type CouponResult =
  | { ok: true; discount: number }
  | { ok: false; reason: "inactive" | "currency" | "minimum" | "covers-order"; shortfall?: number };

type CouponTerms = Pick<AdminCoupon, "discount_amount" | "min_cart_value" | "currency" | "is_active"> & {
  /** Optional so carts saved before percentage coupons existed still read as flat amounts. */
  discount_type?: AdminCoupon["discount_type"];
  max_discount?: AdminCoupon["max_discount"];
};

/**
 * The single place coupon rules live, so the admin preview and checkout can
 * never disagree. Percentages are rounded to the cent, then held to
 * `max_discount` if one is set.
 *
 * A coupon that would take off the whole subtotal doesn't apply
 * ("covers-order"): the order would cost $0, which PayPal can't charge, and
 * the goods would ship free. Flat coupons with no minimum and percentages that
 * round up to the full amount could otherwise do that.
 */
export function evaluateCoupon(coupon: CouponTerms, subtotal: number, currency: string): CouponResult {
  if (!coupon.is_active) return { ok: false, reason: "inactive" };
  if (coupon.currency !== currency) return { ok: false, reason: "currency" };
  if (subtotal < coupon.min_cart_value) {
    return { ok: false, reason: "minimum", shortfall: Math.round((coupon.min_cart_value - subtotal) * 100) / 100 };
  }
  const off =
    coupon.discount_type === "percent"
      ? Math.min(Math.round(subtotal * coupon.discount_amount) / 100, coupon.max_discount ?? Infinity)
      : coupon.discount_amount;
  if (subtotal > 0 && off >= subtotal) return { ok: false, reason: "covers-order" };
  return { ok: true, discount: Math.min(off, subtotal) };
}

/** "15% off", "15% off, up to $40.00" or "$10.00 off". */
export function describeDiscount(
  coupon: Pick<CouponTerms, "discount_type" | "discount_amount" | "max_discount" | "currency">,
) {
  if (coupon.discount_type !== "percent") return `${formatMoney(coupon.discount_amount, coupon.currency)} off`;
  const cap = coupon.max_discount ? `, up to ${formatMoney(coupon.max_discount, coupon.currency)}` : "";
  return `${formatPercent(coupon.discount_amount)} off${cap}`;
}

export function formatPercent(value: number) {
  return `${Number.isInteger(value) ? value : value.toFixed(2).replace(/0$/, "")}%`;
}
