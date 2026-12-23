import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ReviewForm, ReviewedProduct } from "@/components/reviews/ReviewForm";
import { loadReviewableOrder } from "@/lib/reviews/order";
import { shortName } from "@/lib/reviews/validation";
import { CONTACT } from "@/lib/site";

export const metadata: Metadata = {
  title: "Review your order",
  robots: { index: false, follow: false },
  // The URL is the customer's key to this page: don't send it to other sites.
  referrer: "no-referrer",
};

/** Where a customer reviews the products of one order, from the signed link the store sent them. */
export default function ReviewPage({ params }: PageProps<"/review/[token]">) {
  return (
    <section className="shell pb-24 pt-32 md:pb-32 md:pt-40">
      <div className="mx-auto max-w-4xl">
        <span className="label text-accent">Verified purchase</span>
        <h1 className="mt-5 font-display text-[clamp(2.4rem,5vw,3.6rem)] leading-none">Review your order</h1>
        {/* Only the order depends on the URL; the heading prerenders. */}
        <Suspense fallback={<div aria-busy="true" className="mt-12 h-96 animate-pulse bg-bone-deep" />}>
          <OrderReviews params={params} />
        </Suspense>
      </div>
    </section>
  );
}

async function OrderReviews({ params }: Pick<PageProps<"/review/[token]">, "params">) {
  const { token } = await params;
  const reviewable = await loadReviewableOrder(token);

  if (!reviewable.ok) {
    return (
      <Notice>
        {reviewable.reason === "invalid"
          ? "This review link has expired or isn't valid."
          : "This order can't be reviewed yet. We'll send you a link once it's on its way."}{" "}
        Questions? Write to{" "}
        <a href={`mailto:${CONTACT.email}`} className="text-ink underline underline-offset-4">
          {CONTACT.email}
        </a>
        .
      </Notice>
    );
  }

  const { order, items } = reviewable;
  if (!items.length) {
    return <Notice>The fragrances in this order are no longer in our catalogue, so they can&apos;t be reviewed.</Notice>;
  }

  const defaults = { author_name: shortName(order.customer_name), author_location: order.city };
  const remaining = items.filter((it) => !it.reviewed).length;

  return (
    <>
      <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted">
        Order <span className="font-mono text-ink">#{order.order_number}</span>.{" "}
        {remaining
          ? "Tell other customers what you thought. Your review appears with a verified-buyer badge once we've had a read; we never publish your email or address."
          : "You've reviewed everything in this order. Thank you!"}
      </p>
      <div className="mt-12">
        {items.map((it) =>
          it.reviewed ? (
            <ReviewedProduct key={it.product_id} product={it} />
          ) : (
            <ReviewForm key={it.product_id} token={token} product={it} defaults={defaults} />
          ),
        )}
      </div>
      <Link
        href="/shop"
        className="mt-6 inline-block border-b border-ink pb-1 text-[12px] font-medium uppercase tracking-[0.18em] hover:opacity-70"
      >
        Back to the shop
      </Link>
    </>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return <p className="mt-8 max-w-xl text-[15px] leading-relaxed text-muted">{children}</p>;
}
