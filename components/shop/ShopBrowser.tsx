"use client";

import { useRouter } from "next/navigation";
import { useEffect, useOptimistic, useState, useTransition } from "react";
import { AnimatePresence, m } from "motion/react";
import { cn } from "@/lib/cn";
import { EASE_OUT } from "@/lib/motion";
import { formatMoney } from "@/lib/admin/format";
import {
  SORTS,
  activeFilterCount,
  filtersToQuery,
  type FacetGroup,
  type ShopFilters,
  type SortValue,
} from "@/lib/shop-filters";

/**
 * Filters, sorting and active-filter chips around the product grid. Every
 * change is a URL change (shareable, back-button friendly); the server
 * filters and re-renders the grid, which dims while that's in flight.
 */
export function ShopBrowser({
  facets,
  filters,
  priceRange,
  currency,
  total,
  basePath = "/shop",
  children,
}: {
  facets: FacetGroup[];
  filters: ShopFilters;
  priceRange: { min: number; max: number };
  currency: string;
  total: number;
  /** Page the filters apply to, e.g. a collection page. */
  basePath?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  // Controls flip immediately; the grid catches up when the server responds.
  const [current, setCurrent] = useOptimistic(filters);
  const [sheetOpen, setSheetOpen] = useState(false);

  const go = (next: ShopFilters) =>
    startTransition(() => {
      setCurrent(next);
      router.push(`${basePath}${filtersToQuery(next)}`, { scroll: false });
    });

  const toggle = (group: FacetGroup, slug: string) => {
    const picked = current.tags[group.slug] ?? [];
    const nextSlugs = picked.includes(slug)
      ? picked.filter((s) => s !== slug)
      : group.selection === "single"
        ? [slug]
        : [...picked, slug];
    go({ ...current, tags: { ...current.tags, [group.slug]: nextSlugs } });
  };

  const clearAll = () => go({ tags: {}, min: null, max: null, sort: current.sort });
  const count = activeFilterCount(current);

  const chips = [
    ...facets.flatMap((g) =>
      g.options
        .filter((o) => (current.tags[g.slug] ?? []).includes(o.slug))
        .map((o) => ({ key: `${g.slug}:${o.slug}`, label: o.name, remove: () => toggle(g, o.slug) })),
    ),
    ...(current.min !== null || current.max !== null
      ? [
          {
            key: "price",
            label: `${current.min !== null ? formatMoney(current.min, currency) : "Any"} – ${
              current.max !== null ? formatMoney(current.max, currency) : "any"
            }`,
            remove: () => go({ ...current, min: null, max: null }),
          },
        ]
      : []),
  ];

  const panel = (
    <FilterPanel
      facets={facets}
      filters={current}
      priceRange={priceRange}
      currency={currency}
      onToggle={toggle}
      onPrice={(min, max) => go({ ...current, min, max })}
    />
  );

  return (
    <div className="mt-10 lg:mt-14">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.16em] lg:hidden"
            aria-haspopup="dialog"
          >
            <FilterIcon />
            Filters{count > 0 && ` (${count})`}
          </button>
          <p className="text-[13px] text-muted" aria-live="polite">
            {pending ? "Updating…" : `${total} ${total === 1 ? "fragrance" : "fragrances"}`}
          </p>
        </div>

        <label className="flex items-center gap-3 text-[12px] uppercase tracking-[0.14em]">
          <span className="text-muted">Sort</span>
          <select
            value={current.sort}
            onChange={(e) => go({ ...current, sort: e.target.value as SortValue })}
            className="border-b border-ink/30 bg-transparent py-1 pr-1 text-[13px] normal-case tracking-normal focus:border-ink focus:outline-none"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Active filters */}
      {chips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {chips.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={c.remove}
              className="group inline-flex items-center gap-2 rounded-full border border-ink/20 bg-paper px-3 py-1.5 text-[12px] transition-colors hover:border-ink"
              aria-label={`Remove filter ${c.label}`}
            >
              {c.label}
              <span aria-hidden className="text-muted group-hover:text-ink">
                ×
              </span>
            </button>
          ))}
          <button type="button" onClick={clearAll} className="ml-1 text-[12px] text-muted underline-offset-4 hover:text-ink hover:underline">
            Clear all
          </button>
        </div>
      )}

      <div className="mt-8 lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10 xl:gap-14">
        <aside aria-label="Filters" className="hidden lg:block">
          <div className="sticky top-28">{panel}</div>
        </aside>

        <div className={cn("transition-opacity duration-300", pending && "pointer-events-none opacity-50")} aria-busy={pending}>
          {children}
        </div>
      </div>

      <FilterSheet open={sheetOpen} onClose={() => setSheetOpen(false)} total={total} pending={pending}>
        {panel}
        {count > 0 && (
          <button type="button" onClick={clearAll} className="mt-6 text-[12px] text-muted underline underline-offset-4">
            Clear all filters
          </button>
        )}
      </FilterSheet>
    </div>
  );
}

function FilterPanel({
  facets,
  filters,
  priceRange,
  currency,
  onToggle,
  onPrice,
}: {
  facets: FacetGroup[];
  filters: ShopFilters;
  priceRange: { min: number; max: number };
  currency: string;
  onToggle: (group: FacetGroup, slug: string) => void;
  onPrice: (min: number | null, max: number | null) => void;
}) {
  return (
    <div className="divide-y divide-line">
      {facets.map((g) => (
        <details key={g.slug} open className="group py-5 first:pt-0">
          <summary className="flex cursor-pointer list-none items-center justify-between text-[12px] font-medium uppercase tracking-[0.16em] [&::-webkit-details-marker]:hidden">
            {g.name}
            <span aria-hidden className="text-muted transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <ul className="mt-4 space-y-2.5">
            {g.options.map((o) => {
              const picked = (filters.tags[g.slug] ?? []).includes(o.slug);
              const disabled = o.count === 0 && !picked;
              return (
                <li key={o.slug}>
                  <label className={cn("flex cursor-pointer items-center gap-3 text-[14px]", disabled && "cursor-default opacity-40")}>
                    <input
                      type={g.selection === "single" ? "radio" : "checkbox"}
                      name={`filter-${g.slug}`}
                      checked={picked}
                      disabled={disabled}
                      onChange={() => onToggle(g, o.slug)}
                      // Radios can't be un-ticked natively; clicking the ticked one clears it.
                      onClick={() => g.selection === "single" && picked && onToggle(g, o.slug)}
                      className="size-4 accent-ink"
                    />
                    <span className="flex-1">{o.name}</span>
                    <span className="text-[12px] tabular-nums text-muted">{o.count}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </details>
      ))}

      <PriceFilter
        key={`${filters.min}-${filters.max}`}
        min={filters.min}
        max={filters.max}
        range={priceRange}
        currency={currency}
        onApply={onPrice}
      />
    </div>
  );
}

function PriceFilter({
  min,
  max,
  range,
  currency,
  onApply,
}: {
  min: number | null;
  max: number | null;
  range: { min: number; max: number };
  currency: string;
  onApply: (min: number | null, max: number | null) => void;
}) {
  const [lo, setLo] = useState(min === null ? "" : String(min));
  const [hi, setHi] = useState(max === null ? "" : String(max));
  const symbol = formatMoney(0, currency).replace(/[\d.,\s]/g, "") || "$";

  const apply = (e?: React.FormEvent) => {
    e?.preventDefault();
    const toNum = (v: string) => (v.trim() === "" || !Number.isFinite(Number(v)) ? null : Math.max(0, Number(v)));
    let a = toNum(lo);
    let b = toNum(hi);
    if (a !== null && b !== null && a > b) [a, b] = [b, a];
    onApply(a, b);
  };

  return (
    <details open className="group py-5">
      <summary className="flex cursor-pointer list-none items-center justify-between text-[12px] font-medium uppercase tracking-[0.16em] [&::-webkit-details-marker]:hidden">
        Price
        <span aria-hidden className="text-muted transition-transform group-open:rotate-45">
          +
        </span>
      </summary>
      <form onSubmit={apply} className="mt-4">
        <div className="flex items-center gap-2">
          <PriceInput label="Minimum price" symbol={symbol} value={lo} onChange={setLo} placeholder={String(range.min)} />
          <span className="text-muted">–</span>
          <PriceInput label="Maximum price" symbol={symbol} value={hi} onChange={setHi} placeholder={String(range.max)} />
        </div>
        <button
          type="submit"
          className="mt-3 w-full border border-ink py-2 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors hover:bg-ink hover:text-bone"
        >
          Apply
        </button>
      </form>
    </details>
  );
}

function PriceInput({
  label,
  symbol,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  symbol: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <label className="flex min-w-0 flex-1 items-center gap-1 border border-line bg-paper px-2 py-1.5 focus-within:border-ink">
      <span className="text-[12px] text-muted">{symbol}</span>
      <input
        type="number"
        inputMode="decimal"
        min={0}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="w-full min-w-0 bg-transparent text-[13px] tabular-nums outline-none"
      />
    </label>
  );
}

function FilterSheet({
  open,
  onClose,
  total,
  pending,
  children,
}: {
  open: boolean;
  onClose: () => void;
  total: number;
  pending: boolean;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <m.div
          className="fixed inset-0 z-[95] bg-ink/40 lg:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <m.div
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            className="absolute inset-y-0 left-0 flex w-[min(88vw,380px)] flex-col bg-bone"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
              <span className="text-[12px] font-medium uppercase tracking-[0.16em]">Filters</span>
              <button type="button" onClick={onClose} aria-label="Close filters" className="flex h-9 w-9 items-center justify-center">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
                  <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-6" data-lenis-prevent>
              {children}
            </div>
            <div className="shrink-0 border-t border-line p-4">
              <button
                type="button"
                onClick={onClose}
                className="h-12 w-full bg-ink text-[12px] font-medium uppercase tracking-[0.18em] text-bone"
              >
                {pending ? "Updating…" : `Show ${total} ${total === 1 ? "result" : "results"}`}
              </button>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}

function FilterIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
      <path d="M4 7h10M18 7h2M4 17h4M12 17h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="16" cy="7" r="2" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="10" cy="17" r="2" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
