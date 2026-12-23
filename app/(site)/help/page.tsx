import type { Metadata } from "next";
import Link from "next/link";
import { STORE_COUNTRY } from "@/lib/checkout/pricing";
import { getSiteSettings } from "@/lib/settings";
import { getShippingRules } from "@/lib/shipping";
import { describeShipping } from "@/lib/shipping/rules";
import { whatsappLink } from "@/types/settings";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Help",
  description: "Shipping, payment and choosing a fragrance at Aromahub.",
  alternates: { canonical: "/help" },
};

const LINK = "underline underline-offset-4 transition-colors hover:text-accent";

/**
 * Answers limited to what the shop actually does: shipping figures come from
 * the rates checkout charges (Admin > Shipping), and contact follows Admin > Storefront.
 * There is no returns policy here because none has been decided yet.
 */
export default async function HelpPage() {
  const [{ whatsapp }, shipping] = await Promise.all([getSiteSettings(), getShippingRules()]);
  const ship = describeShipping(shipping);
  const contactHref = whatsappLink(whatsapp, whatsapp.general_message);

  const topics: { id: string; title: string; items: { q: string; a: React.ReactNode }[] }[] = [
    {
      id: "fragrances",
      title: "Our fragrances",
      items: [
        {
          q: "Are these the original designer perfumes?",
          a: "No. They are our own fragrances, inspired by well-known scents. Aromahub is not affiliated with the brands named on our product pages; the names only show which scent inspired ours.",
        },
        {
          q: "How strong are they?",
          a: "Every fragrance is an extrait de parfum at 30% perfume concentration, which is deeper and longer-lasting than a typical eau de parfum.",
        },
        {
          q: "How do I choose one?",
          a: (
            <>
              <Link href="/search" className={LINK}>
                Search
              </Link>{" "}
              for a perfume you already love to see our take on it, or browse by mood, occasion and season in the{" "}
              <Link href="/find-your-scent" className={LINK}>
                scent guide
              </Link>
              .
            </>
          ),
        },
      ],
    },
    {
      id: "shipping",
      title: "Shipping",
      items: [
        { q: "Where do you ship?", a: `We ship within ${STORE_COUNTRY.name}, to every province and territory.` },
        {
          q: "How much is shipping?",
          a: ship.freeFrom
            ? `Shipping is free on orders over ${ship.freeFrom}. Below that it is ${ship.rates}. The ${ship.freeFrom} is counted after discounts and before tax.`
            : `Shipping is ${ship.rates}.`,
        },
      ],
    },
    {
      id: "payment",
      title: "Payment",
      items: [
        { q: "How can I pay?", a: "Checkout is handled securely by PayPal. All prices are in Canadian dollars." },
        {
          q: "Is tax included in the price?",
          a: "No. Sales tax depends on your province and is added at checkout, where you see the full total before you pay.",
        },
        { q: "How do I use a promo code?", a: "Enter it in your cart before you check out. The discount then shows in your order total." },
      ],
    },
  ];

  return (
    <section className="shell pb-24 pt-36 md:pb-32 md:pt-44">
      <SectionHeading as="h1" label="Help" title="Questions, answered" />

      <div className="divide-y divide-line">
        {topics.map((topic) => (
          <section
            key={topic.id}
            id={topic.id}
            aria-labelledby={`${topic.id}-heading`}
            className="grid scroll-mt-28 gap-6 py-12 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-10 md:py-16"
          >
            <h2 id={`${topic.id}-heading`} className="font-display text-[clamp(1.6rem,3vw,2.3rem)] leading-tight">
              {topic.title}
            </h2>
            <dl className="max-w-2xl space-y-8">
              {topic.items.map((item) => (
                <div key={item.q}>
                  <dt className="text-[16px] font-medium">{item.q}</dt>
                  <dd className="mt-2 text-[15px] leading-relaxed text-muted">{item.a}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}

        {contactHref && (
          <section
            id="contact"
            aria-labelledby="contact-heading"
            className="grid scroll-mt-28 gap-6 py-12 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-10 md:py-16"
          >
            <h2 id="contact-heading" className="font-display text-[clamp(1.6rem,3vw,2.3rem)] leading-tight">
              Contact us
            </h2>
            <p className="max-w-2xl text-[15px] leading-relaxed text-muted">
              Something else, or a question about an order?{" "}
              <a href={contactHref} target="_blank" rel="noreferrer noopener" className={LINK}>
                Message us on WhatsApp
              </a>
              . If it&apos;s about an order, include your order number.
            </p>
          </section>
        )}
      </div>
    </section>
  );
}
