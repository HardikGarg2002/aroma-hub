"use client";

import { useSearchUi } from "@/lib/ui/search-store";
import { MagneticButton } from "@/components/ui/MagneticButton";

/** A plain button that opens the header search panel, for use inside server components. */
export function OpenSearchButton({ className, children }: { className?: string; children: React.ReactNode }) {
  const openSearch = useSearchUi((s) => s.openSearch);
  return (
    <button type="button" onClick={openSearch} className={className}>
      {children}
    </button>
  );
}

/** The same, styled as a MagneticButton CTA. */
export function OpenSearchMagneticButton({
  variant,
  children,
}: {
  variant?: "solid" | "outline";
  children: React.ReactNode;
}) {
  const openSearch = useSearchUi((s) => s.openSearch);
  return (
    <MagneticButton onClick={openSearch} variant={variant}>
      {children}
    </MagneticButton>
  );
}
