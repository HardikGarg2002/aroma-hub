import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { listApprovedReviews } from "@/lib/admin/reviews";
import { REVIEWS_TAG } from "@/lib/cache-tags";

/**
 * Storefront reads of approved reviews. One cached read of them all
 * (`use cache: remote`, as in lib/catalog.ts), tagged REVIEWS_TAG; each
 * product's list and average are derived from it, so product pages cost no
 * extra queries. Approving or rejecting a review in the admin expires the tag
 * at once; "days" only bounds how stale an edit made directly in the
 * database can get.
 */

/** What the storefront shows of a review: no order id, no status. */
export interface PublicReview {
  id: string;
  product_id: string;
  rating: number;
  title: string | null;
  body: string;
  author_name: string;
  author_location: string | null;
  /** ISO-8601 */
  created_at: string;
}

export interface RatingSummary {
  /** Mean rating, to one decimal. */
  average: number;
  count: number;
}

/**
 * Every approved review, newest first. Empty (rather than an error) before
 * 0013_reviews.sql has been run, so product pages still render.
 */
export async function getApprovedReviews(): Promise<PublicReview[]> {
  try {
    return await loadApprovedReviews();
  } catch (error) {
    // Outside the cached scope, so a failed read is retried rather than cached.
    console.error("[reviews] unavailable:", error);
    return [];
  }
}

async function loadApprovedReviews(): Promise<PublicReview[]> {
  "use cache: remote";
  cacheLife("days");
  cacheTag(REVIEWS_TAG);

  return (await listApprovedReviews()).map((r) => ({
    id: r.id,
    product_id: r.product_id,
    rating: r.rating,
    title: r.title,
    body: r.body,
    author_name: r.author_name,
    author_location: r.author_location,
    created_at: r.created_at,
  }));
}

export function summarize(reviews: Pick<PublicReview, "rating">[]): RatingSummary | null {
  if (!reviews.length) return null;
  const total = reviews.reduce((sum, r) => sum + r.rating, 0);
  return { average: Math.round((total / reviews.length) * 10) / 10, count: reviews.length };
}

/** A product's approved reviews, newest first, and their average. */
export async function getProductReviews(
  productId: string,
): Promise<{ reviews: PublicReview[]; summary: RatingSummary | null }> {
  const reviews = (await getApprovedReviews()).filter((r) => r.product_id === productId);
  return { reviews, summary: summarize(reviews) };
}
