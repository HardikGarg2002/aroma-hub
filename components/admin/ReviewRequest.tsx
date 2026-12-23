"use client";

import { useState } from "react";
import { input } from "./form";

/**
 * The order's review link, to copy or send. There's no email service yet, so
 * "Email customer" opens a prefilled message in the admin's own mail app.
 */
export function ReviewRequest({
  url,
  expires,
  customerName,
  customerEmail,
  orderNumber,
  reviewed,
  total,
}: {
  url: string;
  /** Display date the link stops working. */
  expires: string;
  customerName: string;
  customerEmail: string;
  orderNumber: string;
  /** Products in the order already reviewed, and how many can be. */
  reviewed: number;
  total: number;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the field is selectable, so it can still be copied by hand.
    }
  };

  const firstName = customerName.trim().split(/\s+/)[0] || "there";
  const subject = `How are you finding your Aromahub order #${orderNumber}?`;
  const body = [
    `Hi ${firstName},`,
    "",
    "Thank you again for your order. Once you've had a few days with your fragrance, we'd love to hear what you think.",
    "",
    "You can leave a review here, no account needed:",
    url,
    "",
    "It takes a minute, and it helps other customers find their scent.",
    "",
    "Warmly,",
    "Aromahub",
  ].join("\n");
  const mailto = `mailto:${customerEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-soft">
        {reviewed === total
          ? `Reviewed: all ${total} ${total === 1 ? "product" : "products"}.`
          : `${reviewed} of ${total} ${total === 1 ? "product" : "products"} reviewed.`}
      </p>
      <input
        readOnly
        value={url}
        aria-label="Review link"
        onFocus={(e) => e.currentTarget.select()}
        className={`${input()} font-mono text-xs`}
      />
      <div className="flex gap-2">
        <button
          type="button"
          onClick={copy}
          className="flex-1 rounded-md border border-line px-3 py-2 text-sm font-medium transition-colors hover:border-ink"
        >
          {copied ? "Copied" : "Copy link"}
        </button>
        <a
          href={mailto}
          className="flex-1 rounded-md bg-ink px-3 py-2 text-center text-sm font-medium text-bone transition-opacity hover:opacity-90"
        >
          Email customer
        </a>
      </div>
      <p className="text-xs text-muted">Works until {expires}. Anyone with the link can review this order, so send it only to the customer.</p>
    </div>
  );
}
