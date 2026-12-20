import Image from "next/image";
import type { SiteSettings } from "@/types/settings";
import { BLUR, canOptimize } from "@/lib/images";
import { cn } from "@/lib/cn";
import { CopyCode } from "@/components/promo/CopyCode";
import { Countdown } from "@/components/promo/Countdown";
import { FadeIn } from "@/components/ui/FadeIn";
import { MagneticButton } from "@/components/ui/MagneticButton";

/**
 * Homepage promotion band, configured under Admin > Storefront. The caller
 * hides it once `ends_at` has passed; the countdown also disappears at zero
 * for visitors already on the page.
 *
 * Shares the offer popup's language (bone card, hairline frame, amber light,
 * coupon ticket, pill CTA) but is laid out editorially for its width: the
 * title holds the left, the details sit right of a hairline rule. With an
 * image, the photo and the framed text are two inset panels of one card.
 */
export function PromoBanner({ promo }: { promo: SiteSettings["promo_banner"] }) {
  const hasImage = Boolean(promo.image_url);
  const hasCta = Boolean(promo.cta_label && promo.cta_href);
  const hasActions = hasCta || Boolean(promo.coupon_code);

  const heading = (
    <>
      {promo.eyebrow && (
        <FadeIn delay={0.1} as="span" className="label flex items-center gap-3 text-accent">
          <span aria-hidden className="h-px w-8 bg-accent/50" />
          {promo.eyebrow}
        </FadeIn>
      )}
      <FadeIn delay={0.16}>
        <h2
          className={cn(
            "mt-5 font-display leading-[0.95]",
            hasImage ? "text-[clamp(2.4rem,4.4vw,3.75rem)]" : "text-[clamp(2.6rem,6vw,5.25rem)]",
          )}
        >
          {promo.title}
        </h2>
      </FadeIn>
    </>
  );

  const details = (
    <>
      {promo.body && (
        <FadeIn delay={0.22}>
          <p className="max-w-[40ch] text-[15px] leading-relaxed text-ink-soft">{promo.body}</p>
        </FadeIn>
      )}

      {promo.ends_at && (
        <FadeIn delay={0.28} className="mt-7">
          <p className="mb-3 text-[10px] uppercase tracking-[0.2em] text-muted">Ends in</p>
          <Countdown endsAt={promo.ends_at} />
        </FadeIn>
      )}

      {hasActions && (
        <FadeIn delay={0.34} className="mt-8 w-full">
          {promo.coupon_code && (
            <p className="mb-2.5 text-[10px] uppercase tracking-[0.2em] text-muted">Your code · apply at checkout</p>
          )}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
            {promo.coupon_code && (
              <CopyCode code={promo.coupon_code} size="lg" className="min-w-0 flex-1 rounded-full bg-paper/70 px-6" />
            )}
            {hasCta && (
              <div className={cn("[&>div]:h-full", promo.coupon_code && "[&>div]:w-full sm:[&>div]:w-auto")}>
                <MagneticButton
                  href={promo.cta_href}
                  pull={4}
                  className={cn("h-full min-h-12", promo.coupon_code && "w-full sm:w-auto")}
                >
                  {promo.cta_label}
                </MagneticButton>
              </div>
            )}
          </div>
        </FadeIn>
      )}
    </>
  );

  return (
    <section aria-label={promo.title} className="shell py-10 md:py-14">
      <FadeIn
        className={cn(
          "relative isolate overflow-hidden rounded-[2rem] bg-bone-deep p-2.5 shadow-card md:p-3",
          hasImage && "md:grid md:grid-cols-[1fr_1.15fr] md:gap-3",
        )}
      >
        {/* Two soft washes of light: amber from the top right, floral from the bottom left. */}
        <div
          aria-hidden
          className="pointer-events-none absolute -right-56 -top-56 -z-10 h-[40rem] w-[40rem] bg-[radial-gradient(closest-side,rgb(224_181_115/0.26),transparent)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-64 -left-48 -z-10 h-[36rem] w-[36rem] bg-[radial-gradient(closest-side,rgb(232_201_206/0.3),transparent)]"
        />

        {hasImage && (
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] md:aspect-auto md:min-h-[26rem]">
            <Image
              src={promo.image_url}
              alt=""
              fill
              sizes="(max-width: 768px) 92vw, 45vw"
              placeholder="blur"
              blurDataURL={BLUR}
              unoptimized={!canOptimize(promo.image_url)}
              className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-out-expo)] hover:scale-[1.03]"
            />
          </div>
        )}

        {/* The framed text panel. */}
        <div
          className={cn(
            "relative rounded-[1.5rem] border border-ink/10",
            hasImage ? "mt-2.5 px-7 py-10 md:mt-0 md:px-12 md:py-14" : "px-7 py-12 md:px-14 md:py-16 lg:px-20 lg:py-20",
          )}
        >
          {hasImage ? (
            <div className="flex h-full flex-col justify-center">
              {heading}
              <div className="mt-6">{details}</div>
            </div>
          ) : (
            <div className="grid gap-8 md:grid-cols-[1.15fr_1fr] md:items-end md:gap-14 lg:gap-20">
              <div>{heading}</div>
              <div className="border-t border-ink/10 pt-8 md:border-l md:border-t-0 md:pl-14 md:pt-0 lg:pl-20">
                {details}
              </div>
            </div>
          )}
        </div>
      </FadeIn>
    </section>
  );
}
