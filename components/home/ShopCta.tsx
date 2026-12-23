import { shippingSentence } from "@/lib/shipping/rules";
import type { ShippingRules } from "@/types/shipping";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { RevealText } from "@/components/ui/RevealText";
import { FadeIn } from "@/components/ui/FadeIn";

/** Closing band: one clear next step for anyone who scrolled this far. */
export function ShopCta({ shipping }: { shipping: ShippingRules }) {
  return (
    <section className="py-20 md:py-28">
      <div className="shell max-w-3xl text-center">
        <RevealText as="h2" className="mx-auto text-[clamp(2rem,5vw,3.6rem)] leading-[1.05]">
          Find the one you will keep reaching for.
        </RevealText>

        <FadeIn delay={0.12} y={16}>
          <p className="mx-auto mt-6 max-w-md text-[15px] leading-relaxed text-muted">
            {shippingSentence(shipping)}
          </p>
        </FadeIn>

        <FadeIn delay={0.2} y={16} className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <MagneticButton href="/shop">Shop all fragrances</MagneticButton>
          <MagneticButton href="/collections" variant="outline">
            Browse collections
          </MagneticButton>
        </FadeIn>
      </div>
    </section>
  );
}
