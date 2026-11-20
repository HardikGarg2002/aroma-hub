"use client";

import { usePathname } from "next/navigation";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

/**
 * Floating "chat with us" button. Kept off checkout, where it would sit over
 * the payment buttons and pull people out of the flow.
 */
export function WhatsAppFloat({ href }: { href: string }) {
  const pathname = usePathname();
  if (pathname.startsWith("/checkout")) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="group fixed bottom-5 right-5 z-[70] flex h-14 items-center gap-2 rounded-full bg-[#25D366] px-4 text-white shadow-[0_10px_30px_-10px_rgba(0,0,0,0.45)] transition-transform duration-300 hover:-translate-y-0.5 md:bottom-8 md:right-8"
    >
      <WhatsAppIcon className="h-6 w-6" />
      <span className="hidden text-[12px] font-medium uppercase tracking-[0.14em] sm:inline">Enquire</span>
    </a>
  );
}
