"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

/** Coupon code chip that copies itself to the clipboard. */
export function CopyCode({
  code,
  tone = "light",
  size = "md",
  className,
}: {
  code: string;
  tone?: "light" | "dark";
  /** lg: a full-width ticket with a larger code, for the offer popup. */
  size?: "md" | "lg";
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked (e.g. insecure context): the code is still visible to copy by hand.
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={cn(
        "inline-flex items-center gap-3 border border-dashed uppercase tracking-[0.16em] transition-colors",
        size === "lg" ? "w-full justify-between px-5 py-4 text-[11px]" : "px-4 py-2.5 text-[12px]",
        tone === "dark" ? "border-bone/50 hover:bg-bone/10" : "border-ink/40 hover:bg-ink/5",
        className,
      )}
    >
      <span className={cn("font-mono tracking-[0.12em]", size === "lg" ? "text-[18px] font-medium" : "text-[14px]")}>
        {code}
      </span>
      <span aria-live="polite" className={cn("inline-flex items-center gap-1.5", copied && tone === "light" ? "text-accent" : "opacity-70")}>
        {size === "lg" && (
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" aria-hidden>
            {copied ? (
              <path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <>
                <rect x="8.5" y="8.5" width="11" height="11" stroke="currentColor" strokeWidth="1.4" />
                <path d="M15.5 8.5v-4h-11v11h4" stroke="currentColor" strokeWidth="1.4" />
              </>
            )}
          </svg>
        )}
        {copied ? "Copied" : "Copy"}
      </span>
    </button>
  );
}
