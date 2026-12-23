import Link from "next/link";
import { cacheLife } from "next/cache";
import { SOCIAL_LINKS, type FooterColumn } from "@/lib/navigation";
import { CONTACT } from "@/lib/site";
import { FadeIn } from "@/components/ui/FadeIn";
import { InstagramIcon } from "@/components/ui/InstagramIcon";

export function Footer({ columns }: { columns: FooterColumn[] }) {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-bone-deep">
      <div className="shell pb-10 pt-20 md:pt-28">
        {/* Link columns */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-4 lg:gap-x-10">
          {columns.map((column, i) => (
            <FadeIn key={column.title} delay={i * 0.06} y={20}>
              <h3 className="label mb-5 font-sans">{column.title}</h3>
              <ul className="space-y-3">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      {...(link.href.startsWith("http") && { target: "_blank", rel: "noreferrer noopener" })}
                      className="group inline-flex text-[14px] text-ink-soft transition-colors duration-300 hover:text-accent"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </FadeIn>
          ))}
        </div>

        {/* Fine print */}
        <div className="mt-20 flex flex-col gap-6 border-t border-line pt-8 text-[12px] text-muted md:flex-row md:items-center md:justify-between">
          <div className="space-y-3">
            <address className="flex flex-wrap gap-x-6 gap-y-3 text-[14px] not-italic text-ink-soft">
              <a href={`mailto:${CONTACT.email}`} className="transition-colors duration-300 hover:text-accent">
                {CONTACT.email}
              </a>
              <a href={CONTACT.phone.href} className="transition-colors duration-300 hover:text-accent">
                {CONTACT.phone.label}
              </a>
            </address>
            <p>
              © <CopyrightYear /> Aromahub. All rights reserved.
            </p>
          </div>

          <div className="flex items-center gap-4">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.href}
                href={social.href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={`Aromahub on ${social.label}`}
                className="-m-1 rounded-[30%] p-1 transition-transform duration-300 hover:scale-110"
              >
                <InstagramIcon className="h-9 w-9" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

/**
 * The current year, for the copyright line. Cached so the footer stays part of
 * the prerendered shell; it rolls over within a day of New Year.
 */
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
