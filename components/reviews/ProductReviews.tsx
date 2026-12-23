import type { PublicReview, RatingSummary } from "@/lib/reviews";
import { Stars } from "./Stars";

/** Reviews shown before the rest fold into "Show all". */
const VISIBLE = 6;

const monthYear = new Intl.DateTimeFormat("en-CA", { month: "long", year: "numeric", timeZone: "America/Vancouver" });

/** The product page's reviews: average, spread of ratings, then the reviews, newest first. */
export function ProductReviews({ reviews, summary }: { reviews: PublicReview[]; summary: RatingSummary | null }) {
  const shown = reviews.slice(0, VISIBLE);
  const rest = reviews.slice(VISIBLE);

  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="shell scroll-mt-28 border-t border-line pb-20 pt-16 md:pb-28 md:pt-24">
      <div className="grid gap-12 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-20">
        <div>
          <span className="label">Verified buyers</span>
          <h2 id="reviews-heading" className="mt-4 font-display text-[clamp(2rem,4vw,3rem)] leading-none">
            Reviews
          </h2>
          {summary ? (
            <>
              <div className="mt-8 flex items-end gap-4">
                <span className="font-display text-6xl leading-none tabular-nums">{summary.average.toFixed(1)}</span>
                <div className="pb-1.5">
                  <Stars rating={summary.average} size={16} />
                  <p className="mt-1 text-[13px] text-muted">
                    {summary.count} {summary.count === 1 ? "review" : "reviews"}
                  </p>
                </div>
              </div>
              <Distribution reviews={reviews} />
            </>
          ) : (
            <p className="mt-6 max-w-xs text-[14px] leading-relaxed text-muted">
              No reviews yet. Everyone who buys this fragrance gets a link to review it once their order ships.
            </p>
          )}
        </div>

        {reviews.length > 0 && (
          <div className="min-w-0">
            <ul className="divide-y divide-line border-y border-line">
              {shown.map((r) => (
                <ReviewItem key={r.id} review={r} />
              ))}
            </ul>
            {rest.length > 0 && (
              <details className="group">
                <summary className="mt-6 inline-block cursor-pointer list-none border-b border-ink pb-1 text-[12px] font-medium uppercase tracking-[0.18em] hover:opacity-70 group-open:hidden [&::-webkit-details-marker]:hidden">
                  Show all {reviews.length} reviews
                </summary>
                <ul className="divide-y divide-line border-b border-line">
                  {rest.map((r) => (
                    <ReviewItem key={r.id} review={r} />
                  ))}
                </ul>
              </details>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function Distribution({ reviews }: { reviews: PublicReview[] }) {
  return (
    <dl className="mt-8 space-y-2 text-[12px] text-muted">
      {[5, 4, 3, 2, 1].map((stars) => {
        const count = reviews.filter((r) => r.rating === stars).length;
        return (
          <div key={stars} className="flex items-center gap-3">
            <dt className="w-12 shrink-0">
              {stars} {stars === 1 ? "star" : "stars"}
            </dt>
            <dd className="flex flex-1 items-center gap-3">
              <span className="h-1 flex-1 overflow-hidden rounded-full bg-line" aria-hidden>
                <span className="block h-full bg-accent" style={{ width: `${(count / reviews.length) * 100}%` }} />
              </span>
              <span className="w-6 text-right tabular-nums">{count}</span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

function ReviewItem({ review: r }: { review: PublicReview }) {
  return (
    <li className="py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Stars rating={r.rating} />
        <time dateTime={r.created_at} className="text-[12px] text-muted">
          {monthYear.format(new Date(r.created_at))}
        </time>
      </div>
      {r.title && <h3 className="mt-4 font-display text-2xl leading-tight">{r.title}</h3>}
      <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-ink-soft">{r.body}</p>
      <p className="mt-5 text-[12px] uppercase tracking-[0.14em]">
        <span className="font-medium">{r.author_name}</span>
        {r.author_location && <span className="text-muted"> · {r.author_location}</span>}
        <span className="ml-3 inline-flex items-center gap-1 normal-case tracking-normal text-accent">
          <svg aria-hidden width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
            <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Verified buyer
        </span>
      </p>
    </li>
  );
}
