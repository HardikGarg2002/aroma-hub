"use server";

import { revalidatePath, updateTag } from "next/cache";
import { REVIEWS_TAG } from "@/lib/cache-tags";
import { REVIEW_STATUSES, type ReviewStatus } from "@/types/admin";
import { requireAdmin } from "./auth";
import { setReviewStatus } from "./reviews";

/** Approve, reject or return a review to pending. Throws on failure, for the row's error state. */
export async function moderateReview(id: string, status: ReviewStatus): Promise<void> {
  await requireAdmin();
  if (!REVIEW_STATUSES.includes(status)) throw new Error("Invalid review status.");

  const review = await setReviewStatus(id, status);
  if (!review) throw new Error("This review no longer exists.");

  // Approved reviews are public: show the change on the product page at once.
  updateTag(REVIEWS_TAG);
  revalidatePath("/admin/reviews");
  revalidatePath(`/products/${review.product_id}`);
}
