/**
 * Shipping maths. Pure and client-safe: checkout prices orders with these on
 * the server, and storefront copy describes the same rules, so the promise
 * and the charge can't drift apart.
 */

import { PROVINCES, STORE_COUNTRY } from "@/lib/checkout/pricing";
import type { ShippingRules } from "@/types/shipping";

/** Whether an order of this (discounted) subtotal ships free. */
export const shipsFree = (discountedSubtotal: number, rules: ShippingRules) =>
  rules.free_from > 0 && discountedSubtotal >= rules.free_from;

/**
 * Shipping for an order: free from `free_from`, else the local province's
 * rate or the standard rate. With no province the standard rate applies.
 */
export function shippingFor(discountedSubtotal: number, province: string, rules: ShippingRules) {
  if (discountedSubtotal <= 0 || shipsFree(discountedSubtotal, rules)) return 0;
  return province && province === rules.local_province ? rules.local_rate : rules.standard_rate;
}

/** Pieces of storefront copy describing the rules. */
export function describeShipping(rules: ShippingRules) {
  const dollars = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;
  const local = PROVINCES.find((p) => p.code === rules.local_province);
  const rates =
    local && rules.local_rate !== rules.standard_rate
      ? `${dollars(rules.local_rate)} to ${local.name} and ${dollars(rules.standard_rate)} to the rest of ${STORE_COUNTRY.name}`
      : `a flat ${dollars(rules.standard_rate)}`;
  return {
    /** e.g. "$150", or null when shipping is never free. */
    freeFrom: rules.free_from > 0 ? dollars(rules.free_from) : null,
    /** e.g. "$5 to British Columbia and $10 to the rest of Canada". */
    rates,
  };
}

/** Placeholder for admin-written copy, filled with the free-shipping threshold. */
export const FREE_SHIPPING_TOKEN = "{free_shipping}";

/**
 * Admin-written copy (the announcement bar) with FREE_SHIPPING_TOKEN replaced
 * by the current threshold, e.g. "$150", so the promise follows the rules in
 * Admin > Shipping. Null when the message uses the token but shipping is never
 * free: there is nothing true to say, so the message is left out.
 */
export function fillShippingToken(message: string, rules: ShippingRules): string | null {
  if (!message.includes(FREE_SHIPPING_TOKEN)) return message;
  const { freeFrom } = describeShipping(rules);
  return freeFrom ? message.replaceAll(FREE_SHIPPING_TOKEN, freeFrom) : null;
}

/** One sentence for the storefront, e.g. "Free shipping across Canada on orders over $150; below that, …". */
export function shippingSentence(rules: ShippingRules) {
  const { freeFrom, rates } = describeShipping(rules);
  return freeFrom
    ? `Free shipping across ${STORE_COUNTRY.name} on orders over ${freeFrom}; below that, ${rates}.`
    : `Shipping is ${rates}.`;
}
