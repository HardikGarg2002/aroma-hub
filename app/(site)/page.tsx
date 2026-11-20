import { Hero } from "@/components/home/Hero";
import { NoteMarquee } from "@/components/home/NoteMarquee";
import { PromoBanner } from "@/components/home/PromoBanner";
import { SignatureScents } from "@/components/home/SignatureScents";
import { NotesExplorer } from "@/components/home/NotesExplorer";
import { Bestsellers } from "@/components/home/Bestsellers";
import { Testimonials } from "@/components/home/Testimonials";
import { Editorial } from "@/components/home/Editorial";
import { Newsletter } from "@/components/home/Newsletter";
import { MoodTiles } from "@/components/home/MoodTiles";
import { getBestsellerProducts, getCollectionWithProducts, getTagGroupBySlug } from "@/lib/catalog";
import { getSiteSettings } from "@/lib/settings";

// Admin saves revalidate this page immediately; this also picks up edits made
// directly in the database, and a promo banner reaching its end time.
export const revalidate = 60;

export default async function HomePage() {
  const settings = await getSiteSettings();
  const { homepage, promo_banner: promo } = settings;

  const [bestsellers, signature, mood] = await Promise.all([
    getBestsellerProducts(),
    getCollectionWithProducts(homepage.signature_collection_id || null, "signature"),
    getTagGroupBySlug("mood"),
  ]);

  // Rendering time is the point: an expired promo should drop off on the next regeneration.
  // eslint-disable-next-line react-hooks/purity
  const promoLive = promo.enabled && promo.title && !(promo.ends_at && Date.parse(promo.ends_at) <= Date.now());

  return (
    <>
      <Hero />
      <NoteMarquee />
      {promoLive && <PromoBanner promo={promo} />}
      {mood && mood.tags.length > 0 && (
        <MoodTiles groupSlug={mood.slug} moods={mood.tags} title={homepage.mood_title} intro={homepage.mood_intro} />
      )}
      {signature && signature.products.length > 0 && (
        <SignatureScents
          collection={signature.collection}
          products={signature.products}
          title={homepage.signature_title}
          intro={homepage.signature_intro}
        />
      )}
      {/* Disabled for now. To re-enable the pinned scent story, import
          ScentStory from "@/components/home/ScentStory" and render it here. */}
      <NotesExplorer />
      {bestsellers.length > 0 && (
        <Bestsellers products={bestsellers} title={homepage.bestsellers_title} intro={homepage.bestsellers_intro} />
      )}
      <Testimonials />
      <Editorial />
      <Newsletter />
    </>
  );
}
