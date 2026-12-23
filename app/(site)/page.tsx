import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { Hero } from "@/components/home/Hero";
import { HowItWorks } from "@/components/home/HowItWorks";
import { PromoBanner } from "@/components/home/PromoBanner";
import { Bestsellers } from "@/components/home/Bestsellers";
import { MoodTiles } from "@/components/home/MoodTiles";
import { SignatureScents } from "@/components/home/SignatureScents";
import { Testimonials } from "@/components/home/Testimonials";
import { ShopCta } from "@/components/home/ShopCta";
import { getBestsellerProducts, getCollectionWithProducts, getTagGroupBySlug } from "@/lib/catalog";
import { getSiteSettings } from "@/lib/settings";
import { getShippingRules } from "@/lib/shipping";
import type { SiteSettings } from "@/types/settings";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/**
 * The page is a short path to checkout:
 *   what we make (Hero) → why it's worth it (HowItWorks) → offer (Promo)
 *   → what to buy (Bestsellers) → help choosing (Moods) → the house (Signature)
 *   → proof (Testimonials) → next step (ShopCta).
 *
 * Retired from this page, still in components/home: NoteMarquee, NotesExplorer
 * and Editorial (static mock data, links to /shop/<family> and /journal, which
 * don't exist), ScentStory, and Newsletter (no signup endpoint yet).
 */
export default async function HomePage() {
  const [settings, shipping] = await Promise.all([getSiteSettings(), getShippingRules()]);
  const { homepage, promo_banner: promo } = settings;

  const [bestsellers, signature, mood] = await Promise.all([
    getBestsellerProducts(8),
    getCollectionWithProducts(homepage.signature_collection_id || null, "signature", 12),
    getTagGroupBySlug("mood"),
  ]);

  // A product can be both a bestseller and in the signature collection; show it once.
  const shown = new Set(bestsellers.map((p) => p.id));
  const signatureProducts = signature?.products.filter((p) => !shown.has(p.id)).slice(0, 4) ?? [];

  const promoLive = await isPromoLive(promo);

  return (
    <>
      <Hero />
      <HowItWorks shipping={shipping} />
      {promoLive && <PromoBanner promo={promo} />}
      {bestsellers.length > 0 && (
        <Bestsellers products={bestsellers} title={homepage.bestsellers_title} intro={homepage.bestsellers_intro} />
      )}
      {mood && mood.tags.length > 0 && (
        <MoodTiles groupSlug={mood.slug} moods={mood.tags} title={homepage.mood_title} intro={homepage.mood_intro} />
      )}
      {signature && signatureProducts.length > 0 && (
        <SignatureScents
          collection={signature.collection}
          products={signatureProducts}
          title={homepage.signature_title}
          intro={homepage.signature_intro}
        />
      )}
      <Testimonials />
      <ShopCta shipping={shipping} />
    </>
  );
}

/**
 * Whether the promo banner should show. Checked against the clock inside a
 * cache that refreshes every minute, so an expired promo drops off within a
 * minute while the page still prerenders. (The countdown also hides itself at
 * zero for visitors already on the page.)
 */
async function isPromoLive(promo: SiteSettings["promo_banner"]): Promise<boolean> {
  "use cache";
  cacheLife("minutes");
  return Boolean(promo.enabled && promo.title && !(promo.ends_at && Date.parse(promo.ends_at) <= Date.now()));
}
