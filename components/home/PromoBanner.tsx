import Image from "next/image";
import Link from "next/link";
import type { SiteSettings } from "@/types/settings";
import { BLUR, canOptimize } from "@/lib/images";
import { cn } from "@/lib/cn";
import { CopyCode } from "@/components/promo/CopyCode";
import { Countdown } from "@/components/promo/Countdown";

/**
 * Homepage promotion band, configured under Admin > Storefront. The caller
 * hides it once `ends_at` has passed; the countdown also disappears at zero
 * for visitors already on the page.
 */
export function PromoBanner({ promo }: { promo: SiteSettings["promo_banner"] }) {
  const hasImage = Boolean(promo.image_url);

  return (
    <section aria-label={promo.title} className="shell py-10 md:py-14">
      <div className={cn("relative overflow-hidden bg-ink text-bone", hasImage && "md:grid md:grid-cols-[1.1fr_1fr]")}>
        <div className="relative z-10 flex flex-col justify-center gap-6 px-6 py-12 md:px-12 md:py-16 lg:px-16">
          {promo.eyebrow && <p className="label text-accent-soft">{promo.eyebrow}</p>}
          <h2 className="font-display text-[clamp(2.4rem,5vw,4.25rem)] font-light leading-[0.98]">{promo.title}</h2>
          {promo.body && <p className="max-w-md text-[15px] leading-relaxed text-bone/80">{promo.body}</p>}

          {promo.ends_at && <Countdown endsAt={promo.ends_at} />}

          {(promo.coupon_code || (promo.cta_label && promo.cta_href)) && (
            <div className="flex flex-wrap items-center gap-4">
              {promo.cta_label && promo.cta_href && (
                <Link
                  href={promo.cta_href}
                  className="inline-flex h-12 items-center bg-bone px-6 text-[12px] font-medium uppercase tracking-[0.18em] text-ink transition-opacity hover:opacity-90"
                >
                  {promo.cta_label}
                </Link>
              )}
              {promo.coupon_code && <CopyCode code={promo.coupon_code} tone="dark" />}
            </div>
          )}
        </div>

        {hasImage && (
          <div className="relative aspect-[16/10] md:aspect-auto">
            <Image
              src={promo.image_url}
              alt=""
              fill
              sizes="(max-width: 768px) 92vw, 45vw"
              placeholder="blur"
              blurDataURL={BLUR}
              unoptimized={!canOptimize(promo.image_url)}
              className="object-cover"
            />
          </div>
        )}
      </div>
    </section>
  );
}
