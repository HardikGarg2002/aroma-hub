import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ReviewModeration } from "@/components/admin/ReviewModeration";
import { Stars } from "@/components/reviews/Stars";
import { requireAdmin } from "@/lib/admin/auth";
import { listReviews } from "@/lib/admin/reviews";
import { formatDateTime } from "@/lib/admin/format";
import { REVIEW_STATUSES, type AdminReview, type ReviewStatus } from "@/types/admin";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Reviews" };

const STATUS_TONE: Record<ReviewStatus, string> = {
  pending: "bg-amber/40 text-ink",
  approved: "bg-ink text-bone",
  rejected: "bg-bone-deep text-muted",
};

function reviewsUrl(status: ReviewStatus | undefined) {
  return status ? `/admin/reviews?status=${status}` : "/admin/reviews";
}

export default async function AdminReviewsPage({ searchParams }: PageProps<"/admin/reviews">) {
  await requireAdmin();
  const { status: raw } = await searchParams;
  const status = REVIEW_STATUSES.find((s) => s === raw);

  let all: AdminReview[];
  try {
    all = await listReviews();
  } catch (error) {
    console.error("[admin] reviews unavailable:", error);
    return (
      <>
        <AdminPageHeader title="Reviews" />
        <p className="mt-8 rounded-lg border border-line bg-paper p-6 text-sm text-ink-soft">
          Reviews couldn&apos;t be loaded. If this is a new setup, run{" "}
          <code className="font-mono">supabase/migrations/0013_reviews.sql</code> in the Supabase SQL editor.
        </p>
      </>
    );
  }

  const counts = Object.fromEntries(REVIEW_STATUSES.map((s) => [s, all.filter((r) => r.status === s).length]));
  const reviews = status ? all.filter((r) => r.status === status) : all;
  const tabs = [
    { label: "All", href: reviewsUrl(undefined), active: !status, count: all.length },
    ...REVIEW_STATUSES.map((s) => ({ label: s, href: reviewsUrl(s), active: status === s, count: counts[s] })),
  ];

  return (
    <>
      <AdminPageHeader
        title="Reviews"
        description={`${all.length} ${all.length === 1 ? "review" : "reviews"} · ${counts.pending} waiting for approval`}
      />
      <p className="mt-4 max-w-2xl text-sm text-muted">
        Customers review through the link on each shipped or delivered order (open the order to copy it). Reviews show
        on the product page only once approved. Publish honest low ratings too; reject only spam, abuse or reviews that
        aren&apos;t about the product.
      </p>

      <nav aria-label="Filter by status" className="mt-6 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            aria-current={t.active ? "page" : undefined}
            className={cn(
              "rounded-full border px-3 py-1 text-sm capitalize transition-colors",
              t.active ? "border-ink bg-ink text-bone" : "border-line text-ink-soft hover:border-ink",
            )}
          >
            {t.label} <span className="ml-1 tabular-nums opacity-60">{t.count}</span>
          </Link>
        ))}
      </nav>

      <ul className="mt-6 space-y-4">
        {reviews.map((r) => (
          <li key={r.id} className="rounded-lg border border-line bg-paper p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <Stars rating={r.rating} />
                  <span
                    className={cn(
                      "inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize",
                      STATUS_TONE[r.status],
                    )}
                  >
                    {r.status}
                  </span>
                </div>
                <p className="mt-2 text-sm">
                  <Link href={`/admin/products/${r.product_id}`} className="font-medium hover:text-accent">
                    {r.product_name}
                  </Link>
                  <span className="text-muted"> · </span>
                  <Link href={`/admin/orders/${r.order_id}`} className="text-muted hover:text-accent">
                    View order
                  </Link>
                  {r.status === "approved" && (
                    <>
                      <span className="text-muted"> · </span>
                      <Link href={`/products/${r.product_id}#reviews`} className="text-muted hover:text-accent">
                        On site
                      </Link>
                    </>
                  )}
                </p>
              </div>
              <ReviewModeration
                key={`${r.id}-${r.status}`}
                id={r.id}
                status={r.status}
                label={`review by ${r.author_name}`}
              />
            </div>

            {r.title && <p className="mt-4 font-medium">{r.title}</p>}
            <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-soft">{r.body}</p>
            <p className="mt-3 text-xs text-muted">
              {r.author_name}
              {r.author_location && ` · ${r.author_location}`} · {formatDateTime(r.created_at)}
            </p>
          </li>
        ))}
        {reviews.length === 0 && (
          <li className="rounded-lg border border-line bg-paper px-4 py-12 text-center text-sm text-muted">
            {status ? `No ${status} reviews.` : "No reviews yet."}
          </li>
        )}
      </ul>
    </>
  );
}
