import "server-only";

import { supabaseAdmin } from "@/lib/supabase/admin";
import type { AdminReview, NewReview, ReviewStatus } from "@/types/admin";

/**
 * Supabase-backed review store. Mirrors reviews.mock.ts; the picker in
 * reviews.ts chooses between them. Table: supabase/migrations/0013_reviews.sql.
 */

const TABLE = "reviews";

/** Single literal, not a concatenation: the SDK statically parses this string. */
const COLUMNS =
  "id, product_id, product_name, order_id, rating, title, body, author_name, author_location, status, created_at, updated_at" as const;

/** Postgres unique_violation: (order_id, product_id) already has a review. */
const UNIQUE_VIOLATION = "23505";

export async function listReviews(): Promise<AdminReview[]> {
  const { data, error } = await supabaseAdmin()
    .from(TABLE)
    .select(COLUMNS)
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Failed to list reviews: ${error.message}`);
  return data;
}

export async function listApprovedReviews(): Promise<AdminReview[]> {
  const { data, error } = await supabaseAdmin()
    .from(TABLE)
    .select(COLUMNS)
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Failed to list reviews: ${error.message}`);
  return data;
}

export async function listReviewsForOrder(orderId: string): Promise<AdminReview[]> {
  const { data, error } = await supabaseAdmin().from(TABLE).select(COLUMNS).eq("order_id", orderId);

  if (error) throw new Error(`Failed to list reviews: ${error.message}`);
  return data;
}

/** The new review, pending approval; null if this order already has a review of this product. */
export async function createReview(input: NewReview): Promise<AdminReview | null> {
  const { data, error } = await supabaseAdmin()
    .from(TABLE)
    .insert({ ...input, status: "pending" })
    .select(COLUMNS)
    .single();

  if (error?.code === UNIQUE_VIOLATION) return null;
  if (error) throw new Error(`Failed to save review: ${error.message}`);
  return data;
}

export async function setReviewStatus(id: string, status: ReviewStatus): Promise<AdminReview | null> {
  const { data, error } = await supabaseAdmin()
    .from(TABLE)
    .update({ status })
    .eq("id", id)
    .select(COLUMNS)
    .maybeSingle();

  if (error) throw new Error(`Failed to update review: ${error.message}`);
  return data;
}
