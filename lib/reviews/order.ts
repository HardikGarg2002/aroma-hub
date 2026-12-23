import "server-only";

import { getOrder } from "@/lib/admin/orders";
import { findExistingProductIds } from "@/lib/admin/products";
import { listReviewsForOrder } from "@/lib/admin/reviews";
import { canReview, verifyReviewToken } from "./link";

/** One product of the order, as the review page lists it. */
export interface ReviewableItem {
  product_id: string;
  name: string;
  /** Every size of it in the order, e.g. "10 ml, 50 ml". */
  sizes: string;
  image_url: string | null;
  /** This order already has a review of this product. */
  reviewed: boolean;
}

export type ReviewableOrder =
  | { ok: false; reason: "invalid" | "not-eligible" }
  | {
      ok: true;
      order: { id: string; order_number: string; customer_name: string; city: string };
      items: ReviewableItem[];
    };

/**
 * The order behind a review link and the products in it that can be reviewed.
 * "invalid": forged, expired or unknown order. "not-eligible": the order is
 * unpaid, not shipped yet, cancelled or refunded.
 *
 * Products deleted since the order are left out: a review must point at a
 * product that exists.
 */
export async function loadReviewableOrder(token: string): Promise<ReviewableOrder> {
  const orderId = await verifyReviewToken(token);
  if (!orderId) return { ok: false, reason: "invalid" };

  const order = await getOrder(orderId);
  if (!order) return { ok: false, reason: "invalid" };
  if (!canReview(order)) return { ok: false, reason: "not-eligible" };

  const [existing, reviews] = await Promise.all([
    findExistingProductIds(order.items.map((it) => it.product_id)),
    listReviewsForOrder(order.id),
  ]);
  const reviewed = new Set(reviews.map((r) => r.product_id));

  // One entry per product, even when several sizes of it were bought.
  const byProduct = new Map<string, ReviewableItem>();
  for (const it of order.items) {
    if (!existing.has(it.product_id)) continue;
    const seen = byProduct.get(it.product_id);
    if (seen) {
      if (!seen.sizes.split(", ").includes(it.size)) seen.sizes += `, ${it.size}`;
      continue;
    }
    byProduct.set(it.product_id, {
      product_id: it.product_id,
      name: it.name,
      sizes: it.size,
      image_url: it.image_url,
      reviewed: reviewed.has(it.product_id),
    });
  }

  return {
    ok: true,
    order: {
      id: order.id,
      order_number: order.order_number,
      customer_name: order.customer_name,
      city: order.shipping_address.city,
    },
    items: [...byProduct.values()],
  };
}
