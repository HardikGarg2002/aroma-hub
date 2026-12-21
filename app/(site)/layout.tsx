import { Suspense } from "react";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { Header } from "@/components/layout/Header";
import { NavLinks } from "@/components/layout/NavLinks";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { HideOnPaths } from "@/components/layout/HideOnPaths";
import { PromoPopup } from "@/components/promo/PromoPopup";
import { Cursor } from "@/components/ui/Cursor";
import { LoaderCurtain } from "@/components/ui/LoaderCurtain";
import { getSiteSettings } from "@/lib/settings";
import { getTagGroupBySlug } from "@/lib/catalog";
import { buildFooterColumns, buildNavLinks } from "@/lib/navigation";
import { whatsappLink } from "@/types/settings";

/** Public storefront shell: smooth scroll, custom cursor, header and footer. */
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [settings, gender, mood, occasion, season] = await Promise.all([
    getSiteSettings(),
    getTagGroupBySlug("gender"),
    getTagGroupBySlug("mood"),
    getTagGroupBySlug("occasion"),
    getTagGroupBySlug("season"),
  ]);
  const navLinks = buildNavLinks(gender);
  const { announcement, whatsapp, popup } = settings;

  const announcements = announcement.enabled && announcement.messages.length ? announcement.messages : null;
  const chatHref = whatsapp.floating ? whatsappLink(whatsapp, whatsapp.general_message) : null;

  const footerColumns = buildFooterColumns({
    mood,
    occasion,
    season,
    contactHref: whatsappLink(whatsapp, whatsapp.general_message),
  });

  return (
    <MotionProvider>
      <SmoothScroll>
        <LoaderCurtain />
        <Cursor />

        <Header
          announcements={announcements}
          navLinks={navLinks}
          desktopNav={<NavLinks links={navLinks} className="hidden lg:flex" />}
        />

        <main className="flex-1">{children}</main>

        <Footer columns={footerColumns} />

        {/* Both read the pathname, which on routes with dynamic params is only
            known at request time; Suspense lets them stream in after the shell. */}
        {chatHref && (
          <Suspense>
            <HideOnPaths prefixes={["/checkout"]}>
              <WhatsAppFloat href={chatHref} />
            </HideOnPaths>
          </Suspense>
        )}
        {popup.enabled && popup.title && (
          <Suspense>
            <PromoPopup popup={popup} />
          </Suspense>
        )}
      </SmoothScroll>
    </MotionProvider>
  );
}
