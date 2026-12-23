"use server";

import { revalidatePath } from "next/cache";
import { createReview } from "@/lib/admin/reviews";
import { loadReviewableOrder } from "./order";
import { cleanText, validateReview, type ReviewFormErrors, type ReviewFormValues } from "./validation";

export type ReviewFormState =
  | { ok: true }
  | {
      ok: false;
      errors: ReviewFormErrors;
      /** Echoed back so the form keeps what was typed after a failed submit. */
      values: ReviewFormValues;
    }
  | undefined;

/**
 * Saves one product's review from the review page, pending approval. Public:
 * the signed token in the form is what authorises it, and it's checked again
 * here, along with the order's status, rather than trusted from the page.
 */
export async function submitReview(_prev: ReviewFormState, formData: FormData): Promise<ReviewFormState> {
  const text = (key: string) => cleanText(String(formData.get(key) ?? ""));
  const token = String(formData.get("token") ?? "");
  const productId = String(formData.get("product_id") ?? "");

  const values: ReviewFormValues = {
    rating: text("rating"),
    title: text("title"),
    body: text("body"),
    author_name: text("author_name"),
    author_location: text("author_location"),
  };
  const fail = (errors: ReviewFormErrors): ReviewFormState => ({ ok: false, errors, values });

  const errors = validateReview(values);
  if (Object.keys(errors).length) return fail(errors);

  const reviewable = await loadReviewableOrder(token);
  if (!reviewable.ok) {
    return fail({
      form:
        reviewable.reason === "invalid"
          ? "This review link has expired or isn't valid. Contact us and we'll send you a new one."
          : "This order can't be reviewed yet.",
    });
  }

  const item = reviewable.items.find((it) => it.product_id === productId);
  if (!item) return fail({ form: "This product isn't part of your order." });
  if (item.reviewed) return fail({ form: "You've already reviewed this fragrance. Thank you!" });

  let saved;
  try {
    saved = await createReview({
      product_id: item.product_id,
      product_name: item.name,
      order_id: reviewable.order.id,
      rating: Number(values.rating),
      title: values.title || null,
      body: values.body,
      author_name: values.author_name,
      author_location: values.author_location || null,
    });
  } catch (error) {
    // Validation mirrors the CHECK constraints, so this is a database problem:
    // keep the customer on the form with what they wrote, not an error page.
    console.error("[reviews] save failed:", error);
    return fail({ form: "We couldn't save your review just now. Please try again in a moment." });
  }
  // Lost a race with another tab: the unique (order, product) index caught it.
  if (!saved) return fail({ form: "You've already reviewed this fragrance. Thank you!" });

  // So the admin's queue shows it; it isn't public until approved.
  revalidatePath("/admin/reviews");
  return { ok: true };
}
