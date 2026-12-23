import type { AdminReview, NewReview, ReviewStatus } from "@/types/admin";

/**
 * Mock review store -- same contract as the other *.mock.ts stores: in
 * memory, survives hot reloads, resets on server restart. Starts empty: real
 * reviews only come from customers, so none are invented here.
 */

const store = globalThis as typeof globalThis & { __aromaAdminReviews?: AdminReview[] };
const reviews = () => (store.__aromaAdminReviews ??= []);

const newestFirst = (list: AdminReview[]) => [...list].sort((a, b) => b.created_at.localeCompare(a.created_at));

export async function listReviews(): Promise<AdminReview[]> {
  return newestFirst(reviews());
}

export async function listApprovedReviews(): Promise<AdminReview[]> {
  return newestFirst(reviews().filter((r) => r.status === "approved"));
}

export async function listReviewsForOrder(orderId: string): Promise<AdminReview[]> {
  return reviews().filter((r) => r.order_id === orderId);
}

/** The new review, pending approval; null if this order already has a review of this product. */
export async function createReview(input: NewReview): Promise<AdminReview | null> {
  if (reviews().some((r) => r.order_id === input.order_id && r.product_id === input.product_id)) return null;
  const now = new Date().toISOString();
  const review: AdminReview = { ...input, id: crypto.randomUUID(), status: "pending", created_at: now, updated_at: now };
  reviews().push(review);
  return review;
}

export async function setReviewStatus(id: string, status: ReviewStatus): Promise<AdminReview | null> {
  const review = reviews().find((r) => r.id === id);
  if (!review) return null;
  Object.assign(review, { status, updated_at: new Date().toISOString() });
  return review;
}
