import { FLAT_SHIPPING, FREE_SHIPPING_FROM } from "@/lib/checkout/pricing";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { RevealText } from "@/components/ui/RevealText";
import { FadeIn } from "@/components/ui/FadeIn";

/** Closing band: one clear next step for anyone who scrolled this far. */
export function ShopCta() {
  return (
    <section className="py-20 md:py-28">
      <div className="shell max-w-3xl text-center">
        <RevealText as="h2" className="mx-auto text-[clamp(2rem,5vw,3.6rem)] leading-[1.05]">
          Find the one you will keep reaching for.
        </RevealText>

        <FadeIn delay={0.12} y={16}>
          <p className="mx-auto mt-6 max-w-md text-[15px] leading-relaxed text-muted">
            Free shipping across Canada on orders over ${FREE_SHIPPING_FROM}, a flat ${FLAT_SHIPPING} below that.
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
