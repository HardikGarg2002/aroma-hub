"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";
import { cn } from "@/lib/cn";
import { Logo } from "@/components/ui/Logo";
import { EASE_OUT } from "@/lib/motion";
import { useScrollDirection } from "@/hooks/useScrollDirection";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { CartButton } from "@/components/layout/CartButton";
import { CartSheet } from "@/components/cart/CartSheet";
import { SearchDialog, preloadSearchPanel } from "@/components/search/SearchDialog";
import { useSearchUi } from "@/lib/ui/search-store";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import type { NavLink } from "@/lib/navigation";

/**
 * Sticky header that retracts on scroll down and returns on scroll up,
 * gaining a translucent backdrop once away from the top of the page.
 */
export function Header({
  announcements,
  navLinks,
  desktopNav,
}: {
  announcements: readonly string[] | null;
  /** For the mobile menu, which animates each link and so needs the data. */
  navLinks: readonly NavLink[];
  /** The desktop nav, rendered on the server (see NavLinks). */
  desktopNav: React.ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const searchOpen = useSearchUi((s) => s.open);
  const openSearch = useSearchUi((s) => s.openSearch);
  const closeSearch = useSearchUi((s) => s.closeSearch);

  // ⌘K / Ctrl+K opens search from anywhere on the storefront.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openSearch]);
  const { direction, isScrolled, isAtTop } = useScrollDirection(90);

  // Stay put while the mobile menu is open, otherwise it retracts underneath it.
  const hidden = direction === "down" && isScrolled && !menuOpen && !searchOpen;

  // Publish how much of the viewport top the header covers (0 while it's
  // retracted) as --header-offset, so sticky bars below it, like the shop's
  // Filters | Sort bar, can sit just under it and follow it in and out.
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const root = document.documentElement;
    // Rounded down so a sub-pixel header height never leaves a sliver of page
    // showing between the header and the bar.
    const publish = () =>
      root.style.setProperty(
        "--header-offset",
        hidden ? "0px" : `${Math.floor(header.getBoundingClientRect().height)}px`,
      );
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(header);
    return () => observer.disconnect();
  }, [hidden]);

  return (
    <>
      <m.header
        ref={headerRef}
        className={cn(
          "fixed inset-x-0 top-0 z-[80] transition-colors duration-500",
          isScrolled && !menuOpen
            ? "border-b border-line/70 bg-bone/80 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent",
        )}
        initial={false}
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={{ duration: 0.5, ease: EASE_OUT }}
      >
        {announcements && <AnnouncementBar messages={announcements} />}

        <div
          className={cn(
            "shell flex items-center justify-between transition-[height] duration-500",
            isAtTop ? "h-20 md:h-24" : "h-16 md:h-18",
          )}
        >
          {/* Left: mobile menu trigger / desktop nav */}
          <div className="flex flex-1 items-center">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              className="flex flex-col gap-[5px] py-2 lg:hidden"
            >
              <span className="block h-px w-6 bg-ink" />
              <span className="block h-px w-4 bg-ink" />
            </button>

            {desktopNav}
          </div>

          {/* Centre: wordmark */}
          <Link href="/" aria-label="Aromahub, home" className="shrink-0 px-4">
            <Logo
              variant="stacked"
              preload
              decorative
              className={cn(
                "transition-[height] duration-500",
                isAtTop ? "h-16 md:h-[5.25rem]" : "h-13 md:h-15",
              )}
            />
          </Link>

          {/* Right: utilities */}
          <div className="flex flex-1 items-center justify-end gap-5 md:gap-7">
            <button
              type="button"
              onClick={openSearch}
              onPointerEnter={preloadSearchPanel}
              onFocus={preloadSearchPanel}
              aria-label="Search"
              aria-haspopup="dialog"
              aria-expanded={searchOpen}
              className="flex items-center text-[12px] font-medium uppercase tracking-[0.16em]"
            >
              <span className="hidden md:inline">Search</span>
              <svg viewBox="0 0 24 24" className="h-5 w-5 md:hidden" fill="none" aria-hidden>
                <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.5" />
                <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
            <CartButton />
          </div>
        </div>
      </m.header>

      <MobileMenu links={navLinks} open={menuOpen} onClose={() => setMenuOpen(false)} />
      {/* Outside the header: its transform would otherwise anchor the fixed sheet. */}
      <CartSheet />
      <SearchDialog open={searchOpen} onClose={closeSearch} />
    </>
  );
}
