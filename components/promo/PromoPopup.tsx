"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { EASE_OUT, fadeUp, stagger } from "@/lib/motion";
import { cn } from "@/lib/cn";
import { BLUR, canOptimize } from "@/lib/images";
import type { SiteSettings } from "@/types/settings";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { CopyCode } from "./CopyCode";

/**
 * Offer popup. Opens once per visitor after a delay; dismissing it is
 * remembered per offer, so changing the title or code shows it again.
 * Never opens on checkout or the admin.
 */
export function PromoPopup({ popup }: { popup: SiteSettings["popup"] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  const storageKey = `aromahub:popup:${hash(`${popup.title}|${popup.coupon_code}|${popup.body}`)}`;
  const blocked = pathname.startsWith("/checkout");

  useEffect(() => {
    if (blocked) return;
    try {
      if (localStorage.getItem(storageKey)) return;
    } catch {
      return; // Storage disabled: don't nag on every page view.
    }
    const id = window.setTimeout(() => setOpen(true), Math.max(0, popup.delay_seconds) * 1000);
    return () => window.clearTimeout(id);
  }, [blocked, storageKey, popup.delay_seconds]);

  const close = () => {
    setOpen(false);
    try {
      localStorage.setItem(storageKey, "1");
    } catch {}
  };

  useEffect(() => {
    if (!open) return;
    dialog.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // close only touches state and storage; re-binding per render isn't needed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const hasImage = Boolean(popup.image_url);

  return (
    <AnimatePresence>
      {open && !blocked && (
        <m.div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-ink/45 backdrop-blur-[3px] sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          onClick={close}
          data-lenis-prevent
        >
          <m.div
            ref={dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="promo-popup-title"
            tabIndex={-1}
            className={cn(
              "relative grid max-h-[92svh] w-full overflow-y-auto overscroll-contain rounded-t-3xl bg-bone shadow-lift outline-none sm:rounded-3xl",
              hasImage ? "sm:max-w-3xl sm:grid-cols-[5fr_6fr]" : "sm:max-w-[30rem]",
            )}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE_OUT }}
            onClick={(e) => e.stopPropagation()}
          >
            {hasImage && (
              <div className="relative aspect-[16/9] overflow-hidden bg-paper sm:aspect-auto sm:min-h-full">
                <m.div
                  className="absolute inset-0"
                  initial={{ scale: 1.08 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 1.4, ease: EASE_OUT }}
                >
                  <Image
                    src={popup.image_url}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 350px, 100vw"
                    placeholder="blur"
                    blurDataURL={BLUR}
                    unoptimized={!canOptimize(popup.image_url)}
                    className="object-cover"
                  />
                </m.div>
              </div>
            )}

            <div className="relative isolate overflow-hidden px-7 pb-[max(2rem,calc(env(safe-area-inset-bottom)+1.25rem))] pt-10 sm:px-10 sm:pb-10 sm:pt-12">
              {/* Warm amber bloom and a hairline inset frame, like a perfume label. */}
              <div
                aria-hidden
                className="pointer-events-none absolute -right-36 -top-36 -z-10 h-[26rem] w-[26rem] bg-[radial-gradient(closest-side,rgb(224_181_115/0.4),transparent)]"
              />
              <div aria-hidden className="pointer-events-none absolute inset-3 rounded-2xl border border-line sm:inset-4" />

              <m.div
                className={cn("relative flex flex-col", !hasImage && "items-center text-center")}
                initial="hidden"
                animate="visible"
                variants={stagger(0.07, 0.2)}
              >
                <m.p variants={fadeUp} className="label flex items-center gap-3 text-accent">
                  <span aria-hidden className="h-px w-6 bg-accent/60" />
                  Welcome offer
                  {!hasImage && <span aria-hidden className="h-px w-6 bg-accent/60" />}
                </m.p>

                <m.h2
                  variants={fadeUp}
                  id="promo-popup-title"
                  className="mt-5 font-display text-[clamp(2.25rem,5vw,3rem)] leading-[1]"
                >
                  {popup.title}
                </m.h2>

                {popup.body && (
                  <m.p variants={fadeUp} className="mt-4 max-w-[34ch] text-[15px] leading-relaxed text-ink-soft">
                    {popup.body}
                  </m.p>
                )}

                {popup.coupon_code && (
                  <m.div variants={fadeUp} className="mt-7 w-full">
                    <p className="mb-2.5 text-[10px] uppercase tracking-[0.2em] text-muted">Your code · apply at checkout</p>
                    <CopyCode code={popup.coupon_code} size="lg" className="rounded-xl bg-paper/60" />
                  </m.div>
                )}

                <m.div variants={fadeUp} className="mt-7 flex w-full flex-col items-center gap-4">
                  {popup.cta_label && popup.cta_href && (
                    // The wrapper closes the popup when the CTA link is followed.
                    <div onClick={close} className="w-full [&>div]:w-full">
                      <MagneticButton href={popup.cta_href} className="w-full" pull={4}>
                        {popup.cta_label}
                      </MagneticButton>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={close}
                    className="text-[11px] uppercase tracking-[0.18em] text-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
                  >
                    No thanks
                  </button>
                </m.div>
              </m.div>
            </div>

            <button
              type="button"
              onClick={close}
              aria-label="Close offer"
              className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-bone/85 text-ink/70 backdrop-blur-sm transition-colors hover:bg-bone hover:text-ink sm:right-6 sm:top-6"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
                <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}

/** Short, stable string hash (djb2) for the dismissal key. */
function hash(s: string) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
