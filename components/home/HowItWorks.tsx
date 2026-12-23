import Link from "next/link";
import { shippingSentence } from "@/lib/shipping/rules";
import type { ShippingRules } from "@/types/shipping";
import { FadeIn } from "@/components/ui/FadeIn";
import { OpenSearchButton } from "@/components/search/OpenSearchButton";

const ACTION =
  "group mt-6 inline-flex items-center gap-3 text-[12px] font-medium uppercase tracking-[0.18em]";
const ACTION_RULE =
  "block h-px w-8 bg-ink transition-all duration-500 group-hover:w-14 group-hover:bg-accent";

/**
 * The concept in three steps, straight after the hero: what the house makes,
 * why it is worth it, and what buying involves. Shipping figures come from the
 * same settings checkout prices with, so the promise here cannot drift.
 */
export function HowItWorks({ shipping }: { shipping: ShippingRules }) {
  const steps = [
    {
      title: "Start from a scent you love",
      body: "Most of our fragrances are inspired by a designer icon. Search the one you already wear and find our take on it.",
      action: (
        <OpenSearchButton className={ACTION}>
          Search a fragrance
          <span className={ACTION_RULE} />
        </OpenSearchButton>
      ),
    },
    {
      title: "Wear it at extrait strength",
      body: "60% perfume concentration: deeper and longer-lasting than a typical eau de parfum. Poured in small batches, priced without the boutique markup.",
      action: (
        <Link href="/shop" className={ACTION}>
          Shop all fragrances
          <span className={ACTION_RULE} />
        </Link>
      ),
    },
    {
      title: "Delivered to your door",
      body: `${shippingSentence(shipping)} Secure checkout with PayPal.`,
    },
  ];

  return (
    <section aria-labelledby="how-it-works" className="border-y border-line bg-bone-deep/60 py-16 md:py-20">
      <div className="shell">
        <h2 id="how-it-works" className="label scroll-mt-32">
          How Aromahub works
        </h2>

        <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8 lg:gap-14">
          {steps.map((step, i) => (
            <FadeIn key={step.title} as="li" delay={i * 0.08} y={24}>
              <span className="font-display text-[2.5rem] font-light leading-none text-accent/50">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-4 font-display text-[clamp(1.4rem,2.4vw,1.85rem)] leading-tight">{step.title}</h3>
              <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-muted">{step.body}</p>
              {step.action}
            </FadeIn>
          ))}
        </ol>
      </div>
    </section>
  );
}
