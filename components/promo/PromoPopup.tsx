"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import type { SiteSettings } from "@/types/settings";

const loadDialog = () => import("./PromoPopupDialog").then((mod) => mod.PromoPopupDialog);

/** The dialog is fetched only for visitors who are going to see it. */
const PromoPopupDialog = dynamic(loadDialog);

/**
 * Offer popup. Opens once per visitor after a delay; dismissing it is
 * remembered per offer, so changing the title or code shows it again.
 * Never opens on checkout or the admin.
 */
export function PromoPopup({ popup }: { popup: SiteSettings["popup"] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const storageKey = `aromahub:popup:${hash(`${popup.title}|${popup.coupon_code}|${popup.body}`)}`;
  const blocked = pathname.startsWith("/checkout");

  useEffect(() => {
    if (blocked) return;
    try {
      if (localStorage.getItem(storageKey)) return;
    } catch {
      return; // Storage disabled: don't nag on every page view.
    }
    // Fetch the dialog during the delay, so it opens on time.
    void loadDialog();
    const id = window.setTimeout(() => setOpen(true), Math.max(0, popup.delay_seconds) * 1000);
    return () => window.clearTimeout(id);
  }, [blocked, storageKey, popup.delay_seconds]);

  const close = useCallback(() => {
    setOpen(false);
    try {
      localStorage.setItem(storageKey, "1");
    } catch {}
  }, [storageKey]);

  return (
    <AnimatePresence>{open && !blocked && <PromoPopupDialog popup={popup} onClose={close} />}</AnimatePresence>
  );
}

/** Short, stable string hash (djb2) for the dismissal key. */
function hash(s: string) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
