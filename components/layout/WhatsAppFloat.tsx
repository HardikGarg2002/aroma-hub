"use client";

import { usePathname } from "next/navigation";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

/**
 * Floating "chat with us" button. A round icon at rest; on hover or keyboard
 * focus it widens leftwards to reveal a label, so the icon stays pinned to the
 * corner. Kept off checkout, where it would sit over the payment buttons and
 * pull people out of the flow.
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
      data-cursor-hide
      className="group fixed bottom-5 right-5 z-[70] flex h-14 items-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-10px_rgba(0,0,0,0.45)] outline-none transition-[background-color,box-shadow,translate] duration-500 ease-out-expo hover:-translate-y-1 hover:bg-[#1DA851] hover:shadow-[0_18px_40px_-12px_rgba(37,211,102,0.7)] focus-visible:-translate-y-1 focus-visible:bg-[#1DA851] focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-4 focus-visible:ring-offset-bone active:translate-y-0 motion-reduce:transition-colors md:bottom-8 md:right-8"
    >
      {/* Label: a 0fr -> 1fr grid column, so it opens to its natural width. */}
      <span
        aria-hidden
        className="grid grid-cols-[0fr] transition-[grid-template-columns] duration-500 ease-out-expo group-hover:grid-cols-[1fr] group-focus-visible:grid-cols-[1fr] motion-reduce:transition-none"
      >
        <span className="overflow-hidden">
          <span className="block whitespace-nowrap pl-6 text-[12px] font-medium uppercase tracking-[0.16em] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-hover:delay-150 group-hover:duration-300 group-focus-visible:opacity-100">
            Chat with us
          </span>
        </span>
      </span>

      <span className="flex h-14 w-14 shrink-0 items-center justify-center">
        <WhatsAppIcon className="h-7 w-7 transition-transform duration-500 ease-out-expo group-hover:-rotate-12 group-hover:scale-110 motion-reduce:transition-none" />
      </span>
    </a>
  );
}
