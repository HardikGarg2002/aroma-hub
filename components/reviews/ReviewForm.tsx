"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import { submitReview } from "@/lib/reviews/actions";
import { REVIEW_LIMITS, type ReviewFormValues } from "@/lib/reviews/validation";
import { cn } from "@/lib/cn";
import { canOptimize } from "@/lib/images";
import { STAR_PATH } from "./Stars";

const RATING_WORDS = ["", "Not for me", "It's okay", "Good", "Very good", "I love it"];

/** One product's review on the review page. Each product submits on its own. */
export function ReviewForm({
  token,
  product,
  defaults,
}: {
  token: string;
  product: { product_id: string; name: string; sizes: string; image_url: string | null };
  /** Prefilled signature: short name and shipping city. */
  defaults: Pick<ReviewFormValues, "author_name" | "author_location">;
}) {
  const [state, action, pending] = useActionState(submitReview, undefined);
  // After a failed submit React resets the form, so the defaults become what was submitted.
  const values: ReviewFormValues =
    state && !state.ok ? state.values : { rating: "", title: "", body: "", ...defaults };
  const errors = state && !state.ok ? state.errors : {};
  // Controlled, so the stars and their caption follow the choice.
  const [rating, setRating] = useState(Number(values.rating) || 0);
  const [hover, setHover] = useState(0);
  const shown = hover || rating;

  if (state?.ok) {
    return (
      <ProductShell product={product}>
        <p className="font-display text-2xl">Thank you</p>
        <p className="mt-2 text-[14px] text-muted">
          Your review of {product.name} will appear on the site once we&apos;ve had a read.
        </p>
      </ProductShell>
    );
  }

  return (
    <ProductShell product={product}>
      <form action={action} noValidate className="space-y-6">
        <input type="hidden" name="token" value={token} />
        <input type="hidden" name="product_id" value={product.product_id} />

        <fieldset>
          <legend className="text-[12px] font-medium uppercase tracking-[0.14em]">Your rating</legend>
          <div className="mt-3 flex items-center gap-4">
            <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
              {[1, 2, 3, 4, 5].map((n) => (
                <label key={n} className="cursor-pointer" onMouseEnter={() => setHover(n)}>
                  <input
                    type="radio"
                    name="rating"
                    value={n}
                    checked={rating === n}
                    onChange={() => setRating(n)}
                    className="peer sr-only"
                  />
                  <span className="sr-only">
                    {n} {n === 1 ? "star" : "stars"}, {RATING_WORDS[n]}
                  </span>
                  <svg
                    aria-hidden
                    width={30}
                    height={30}
                    viewBox="0 0 24 24"
                    className={cn(
                      "rounded-sm transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent",
                      n <= shown ? "fill-accent text-accent" : "fill-transparent text-muted/60",
                    )}
                    stroke="currentColor"
                    strokeWidth={1.2}
                  >
                    <path d={STAR_PATH} />
                  </svg>
                </label>
              ))}
            </div>
            <span className="text-[14px] text-muted" aria-hidden>
              {RATING_WORDS[shown]}
            </span>
          </div>
          {errors.rating && <p className="mt-2 text-[12px] text-red-700">{errors.rating}</p>}
        </fieldset>

        <Field label="Title" hint="Optional" error={errors.title}>
          <input
            name="title"
            defaultValue={values.title}
            maxLength={REVIEW_LIMITS.title}
            placeholder="Sum it up in a line"
            className={inputClass(errors.title)}
          />
        </Field>

        <Field label="Your review" error={errors.body}>
          <textarea
            name="body"
            defaultValue={values.body}
            rows={5}
            maxLength={REVIEW_LIMITS.bodyMax}
            placeholder="How does it smell on you? How long does it last? Where do you wear it?"
            className={cn(inputClass(errors.body), "resize-y")}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Shown as" error={errors.author_name}>
            <input
              name="author_name"
              defaultValue={values.author_name}
              maxLength={REVIEW_LIMITS.name}
              autoComplete="off"
              className={inputClass(errors.author_name)}
            />
          </Field>
          <Field label="City" hint="Optional" error={errors.author_location}>
            <input
              name="author_location"
              defaultValue={values.author_location}
              maxLength={REVIEW_LIMITS.location}
              autoComplete="off"
              className={inputClass(errors.author_location)}
            />
          </Field>
        </div>

        {errors.form && (
          <p role="alert" className="text-[14px] text-red-700">
            {errors.form}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="bg-ink px-8 py-3.5 text-[12px] font-medium uppercase tracking-[0.18em] text-bone transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {pending ? "Sending…" : "Submit review"}
        </button>
      </form>
    </ProductShell>
  );
}

/** A product that was already reviewed from this order. */
export function ReviewedProduct({
  product,
}: {
  product: { product_id: string; name: string; sizes: string; image_url: string | null };
}) {
  return (
    <ProductShell product={product}>
      <p className="font-display text-2xl">Thank you</p>
      <p className="mt-2 text-[14px] text-muted">
        You&apos;ve reviewed {product.name}. New reviews appear on the site once we&apos;ve had a read.
      </p>
    </ProductShell>
  );
}

function ProductShell({
  product,
  children,
}: {
  product: { name: string; sizes: string; image_url: string | null };
  children: React.ReactNode;
}) {
  return (
    <article className="grid gap-6 border-t border-line py-10 md:grid-cols-[180px_minmax(0,1fr)] md:gap-10">
      <div className="flex items-center gap-4 md:block">
        <div className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden bg-bone-deep md:w-full">
          {product.image_url && (
            <Image
              src={product.image_url}
              alt=""
              fill
              sizes="(min-width: 768px) 180px, 80px"
              // Order images are snapshots and can be on any host, which next/image's allowlist would reject.
              unoptimized={!canOptimize(product.image_url)}
              className="object-cover"
            />
          )}
        </div>
        <div className="md:mt-4">
          <h2 className="font-display text-2xl leading-tight">{product.name}</h2>
          <p className="mt-1 text-[12px] uppercase tracking-[0.14em] text-muted">{product.sizes}</p>
        </div>
      </div>
      <div className="min-w-0">{children}</div>
    </article>
  );
}

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between text-[12px] font-medium uppercase tracking-[0.14em]">
        {label}
        {hint && <span className="text-[11px] font-normal normal-case tracking-normal text-muted">{hint}</span>}
      </span>
      <span className="mt-2 block">{children}</span>
      {error && <span className="mt-1.5 block text-[12px] text-red-700">{error}</span>}
    </label>
  );
}

function inputClass(error?: string) {
  return cn(
    "block w-full border bg-paper px-4 py-3 text-[15px] outline-none transition-colors focus:border-ink",
    error ? "border-red-400" : "border-line",
  );
}
