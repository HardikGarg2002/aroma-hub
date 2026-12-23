/**
 * Review form rules, shared by the form (input limits) and the server action
 * (the check that counts). The same limits are CHECK constraints in
 * supabase/migrations/0013_reviews.sql.
 */

export const REVIEW_LIMITS = {
  title: 120,
  bodyMin: 10,
  bodyMax: 2000,
  name: 60,
  location: 60,
} as const;

export type ReviewFormValues = {
  rating: string;
  title: string;
  body: string;
  author_name: string;
  author_location: string;
};

export type ReviewFormErrors = Partial<Record<keyof ReviewFormValues | "form", string>>;

/** Collapses runs of spaces and tabs, keeps paragraph breaks, trims. */
export function cleanText(value: string): string {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[^\S\n]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Length in characters as Postgres `char_length` counts them (code points).
 * String `.length` counts UTF-16 units, so an emoji is 2 there and 1 in the
 * database: "😍" x5 would pass a `.length >= 10` check and then fail the
 * CHECK constraint.
 */
const chars = (value: string) => [...value].length;

export function validateReview(v: ReviewFormValues): ReviewFormErrors {
  const errors: ReviewFormErrors = {};
  const rating = Number(v.rating);

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = "Choose a rating from 1 to 5 stars.";
  if (chars(v.title) > REVIEW_LIMITS.title) errors.title = `Keep the title under ${REVIEW_LIMITS.title} characters.`;

  if (chars(v.body) < REVIEW_LIMITS.bodyMin) {
    errors.body = `Tell us a little more: at least ${REVIEW_LIMITS.bodyMin} characters.`;
  } else if (chars(v.body) > REVIEW_LIMITS.bodyMax) {
    errors.body = `Keep it under ${REVIEW_LIMITS.bodyMax} characters.`;
  }

  if (!v.author_name) errors.author_name = "Add the name to show with your review.";
  else if (chars(v.author_name) > REVIEW_LIMITS.name) errors.author_name = `Keep it under ${REVIEW_LIMITS.name} characters.`;

  if (chars(v.author_location) > REVIEW_LIMITS.location) {
    errors.author_location = `Keep it under ${REVIEW_LIMITS.location} characters.`;
  }
  return errors;
}

/** "Priya Mehta" -> "Priya M.": the default signature, so full names aren't published unasked. */
export function shortName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return parts[0] ?? "";
  return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
}
