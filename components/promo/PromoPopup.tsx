"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { EASE_OUT } from "@/lib/motion";
import { BLUR, canOptimize } from "@/lib/images";
import type { SiteSettings } from "@/types/settings";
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

  return (
    <AnimatePresence>
      {open && !blocked && (
        <m.div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-ink/40 p-4 backdrop-blur-[2px] sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={close}
          data-lenis-prevent
        >
          <m.div
            ref={dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="promo-popup-title"
            tabIndex={-1}
            className="relative grid w-full max-w-3xl overflow-hidden bg-bone outline-none sm:grid-cols-2"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
            onClick={(e) => e.stopPropagation()}
          >
            {popup.image_url && (
              <div className="relative hidden aspect-[4/5] bg-paper sm:block">
                <Image
                  src={popup.image_url}
                  alt=""
                  fill
                  sizes="384px"
                  placeholder="blur"
                  blurDataURL={BLUR}
                  unoptimized={!canOptimize(popup.image_url)}
                  className="object-cover"
                />
              </div>
            )}

            <div className={popup.image_url ? "p-8 md:p-10" : "p-8 sm:col-span-2 md:p-12"}>
              <button
                type="button"
                onClick={close}
                aria-label="Close offer"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center text-ink/70 hover:text-ink"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
                  <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>

              <p className="label text-accent">Aromahub</p>
              <h2 id="promo-popup-title" className="mt-4 font-display text-[clamp(2rem,4vw,2.75rem)] leading-[1.02]">
                {popup.title}
              </h2>
              {popup.body && <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">{popup.body}</p>}

              {popup.coupon_code && (
                <div className="mt-6">
                  <p className="mb-2 text-[11px] uppercase tracking-[0.16em] text-muted">Use code at checkout</p>
                  <CopyCode code={popup.coupon_code} />
                </div>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-5">
                {popup.cta_label && popup.cta_href && (
                  <Link
                    href={popup.cta_href}
                    onClick={close}
                    className="inline-flex h-12 items-center bg-ink px-6 text-[12px] font-medium uppercase tracking-[0.18em] text-bone transition-opacity hover:opacity-90"
                  >
                    {popup.cta_label}
                  </Link>
                )}
                <button type="button" onClick={close} className="text-[12px] uppercase tracking-[0.16em] text-muted hover:text-ink">
                  No thanks
                </button>
              </div>
            </div>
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
