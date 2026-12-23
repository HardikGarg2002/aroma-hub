import "server-only";

import { SESSION_SECRET } from "@/lib/admin/config";
import { absoluteUrl } from "@/lib/site";
import type { AdminOrder } from "@/types/admin";

/**
 * Signed review links: /review/<orderId>.<expiresAt>.<hmac>.
 *
 * Checkout is guest-only, so the link itself is the proof of purchase: only
 * the store can sign one, and it names a single order. Nothing is stored per
 * link; the one-review-per-product-per-order rule is enforced by the reviews
 * table instead.
 *
 * The HMAC key is derived from its own label, never the admin session key as
 * is: a session token has the same `<a>.<b>.<sig>` shape, so a shared key
 * would let a review link be replayed as an admin session cookie.
 */

/** How long a link works after it's created. */
const LINK_LIFETIME_DAYS = 90;
const DAY = 86_400_000;

const encoder = new TextEncoder();
const secret = process.env.REVIEW_LINK_SECRET || SESSION_SECRET;

let keyPromise: Promise<CryptoKey> | undefined;
function getKey() {
  keyPromise ??= crypto.subtle.importKey(
    "raw",
    encoder.encode(`aromahub-review-links:${secret}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
  return keyPromise;
}

function toBase64Url(bytes: ArrayBuffer) {
  let bin = "";
  for (const b of new Uint8Array(bytes)) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string) {
  const b64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Whether an order can be reviewed: paid, and on its way or arrived.
 * Cancelled, refunded and unpaid orders can't, whatever link they hold.
 */
export function canReview(order: Pick<AdminOrder, "status" | "payment_status">): boolean {
  return order.payment_status === "paid" && (order.status === "shipped" || order.status === "delivered");
}

/**
 * The review link for an order. The expiry is rounded up to a UTC midnight,
 * so the link the admin copies stays the same all day.
 */
export async function reviewLinkFor(orderId: string): Promise<{ url: string; expiresAt: number }> {
  const expiresAt = Math.ceil((Date.now() + LINK_LIFETIME_DAYS * DAY) / DAY) * DAY;
  const payload = `${orderId}.${expiresAt}`;
  const sig = await crypto.subtle.sign("HMAC", await getKey(), encoder.encode(payload));
  return { url: absoluteUrl(`/review/${payload}.${toBase64Url(sig)}`), expiresAt };
}

/** The order id a review token was signed for, or null if it's forged, malformed or expired. */
export async function verifyReviewToken(token: string | undefined): Promise<string | null> {
  if (!token) return null;

  // Every character of a real token is URL-safe, so it arrives undecoded.
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [orderId, exp, sig] = parts;
  if (!UUID.test(orderId)) return null;

  try {
    const valid = await crypto.subtle.verify(
      "HMAC",
      await getKey(),
      fromBase64Url(sig),
      encoder.encode(`${orderId}.${exp}`),
    );
    if (!valid) return null;
  } catch {
    return null; // malformed base64
  }

  const expiresAt = Number(exp);
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) return null;
  return orderId.toLowerCase();
}
