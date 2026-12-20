"use client";

import { useSearchUi } from "@/lib/ui/search-store";

/** A plain button that opens the header search panel, for use inside server components. */
export function OpenSearchButton({ className, children }: { className?: string; children: React.ReactNode }) {
  const openSearch = useSearchUi((s) => s.openSearch);
  return (
    <button type="button" onClick={openSearch} className={className}>
      {children}
    </button>
  );
}
