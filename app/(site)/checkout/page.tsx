import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Checkout } from "@/components/checkout/Checkout";
import { paypalClientId, paypalMode } from "@/lib/paypal";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <section className="shell pb-24 pt-32 md:pb-32 md:pt-40">
      <h1 className="font-display text-[clamp(2.4rem,5vw,3.6rem)] leading-none">Checkout</h1>
      <Suspense fallback={<div aria-busy="true" className="mt-10 min-h-96" />}>
        <PayPalCheckout />
      </Suspense>
    </section>
  );
}

/** PayPal mode comes from server env, so it's read per request rather than baked into the prerender. */
async function PayPalCheckout() {
  await connection();
  const mode = paypalMode();
  return <Checkout mode={mode} clientId={mode === "sandbox" || mode === "live" ? paypalClientId() : ""} />;
}
