"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

/** Coupon code chip that copies itself to the clipboard. */
export function CopyCode({ code, tone = "light", className }: { code: string; tone?: "light" | "dark"; className?: string }) {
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
        "inline-flex items-center gap-3 border border-dashed px-4 py-2.5 text-[12px] uppercase tracking-[0.16em] transition-colors",
        tone === "dark" ? "border-bone/50 hover:bg-bone/10" : "border-ink/40 hover:bg-ink/5",
        className,
      )}
    >
      <span className="font-mono text-[14px] tracking-[0.12em]">{code}</span>
      <span aria-live="polite" className="opacity-70">
        {copied ? "Copied" : "Copy"}
      </span>
    </button>
  );
}
