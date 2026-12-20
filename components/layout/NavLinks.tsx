import Link from "next/link";
import { cn } from "@/lib/cn";
import type { NavLink } from "@/lib/navigation";

/**
 * Desktop nav. Each label carries a rule that draws in from the left on
 * hover/focus — the same accent underline used in the journal cards.
 *
 * CSS-only, so this stays a server component: the client Header receives it
 * already rendered, through its `desktopNav` slot.
 */
export function NavLinks({ links, className }: { links: readonly NavLink[]; className?: string }) {
  return (
    <nav aria-label="Primary" className={cn("flex items-center gap-8", className)}>
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="group relative block whitespace-nowrap py-1 text-[12px] font-medium uppercase tracking-[0.16em]"
        >
          {link.label}
          <span
            aria-hidden
            className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-400 ease-out-expo group-hover:scale-x-100 group-focus-visible:scale-x-100"
          />
        </Link>
      ))}
    </nav>
  );
}
