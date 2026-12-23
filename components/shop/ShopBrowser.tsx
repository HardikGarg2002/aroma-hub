import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/admin/format";
import {
  activeFilterCount,
  clearFilters,
  filtersToQuery,
  toggleTag,
  type FacetGroup,
  type ShopFilters,
} from "@/lib/shop-filters";
import {
  CloseSheetButton,
  OpenSheetButton,
  RemoveFilterLink,
  ResultCount,
  ResultsRegion,
  SheetBackdrop,
  SheetDoneButton,
  ShopFilterForm,
  ShopFiltersProvider,
  SortSelect,
  StickyFilterBar,
  type FilterTarget,
} from "./ShopFilterControls";

const FORM_ID = "shop-filters";

/**
 * Filters, sorting and active-filter chips around the product grid.
 *
 * Server-rendered from the URL: the filter panel is a plain GET form whose
 * inputs are named after the query parameters (one per tag group, plus min,
 * max and sort), so `/shop?mood=fresh-clean&sort=newest` renders with those
 * boxes ticked, and submitting the form is itself a valid filter URL. Chips
 * and "Clear all" are links to the URL without that filter.
 *
 * Everything works without JavaScript. The client pieces in
 * ShopFilterControls only enhance it: changes apply as you click, without a
 * full page load, and the grid (`children`) dims while the server re-renders.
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
  const hrefFor = (f: ShopFilters) => `${basePath}${filtersToQuery(f)}`;
  const count = activeFilterCount(filters);
  const clearHref = hrefFor(clearFilters(filters));

  const chips: { key: string; label: string; href: string; target: FilterTarget }[] = [
    ...facets.flatMap((g) =>
      g.options
        .filter((o) => (filters.tags[g.slug] ?? []).includes(o.slug))
        .map((o) => ({
          key: `${g.slug}:${o.slug}`,
          label: o.name,
          href: hrefFor(toggleTag(filters, g, o.slug)),
          target: [{ name: g.slug, value: o.slug }],
        })),
    ),
    ...(filters.min !== null || filters.max !== null
      ? [
          {
            key: "price",
            label: `${filters.min !== null ? formatMoney(filters.min, currency) : "Any"} – ${filters.max !== null ? formatMoney(filters.max, currency) : "any"}`,
            href: hrefFor({ ...filters, min: null, max: null }),
            target: [{ name: "min" }, { name: "max" }],
          },
        ]
      : []),
  ];

  return (
    <ShopFiltersProvider>
      <div className="mt-10 lg:mt-14">
        {/*
          Toolbar. Below lg: a two-part bar, Filters | Sort, each half one big tap target,
          with the count on its own line underneath.
          lg and up: the count on the left, the sort on the right.
        */}
        <StickyFilterBar>
          <div className="grid grid-cols-2 divide-x divide-line border-y border-line lg:flex lg:items-center lg:justify-between lg:divide-x-0 lg:py-4">
            <OpenSheetButton className="flex h-12 items-center justify-center gap-2.5 text-[12px] font-medium uppercase tracking-[0.16em] transition-colors active:bg-ink/5 lg:hidden">
              <FilterIcon />
              Filters
              {count > 0 && (
                <span className="inline-flex size-5 items-center justify-center rounded-full bg-ink text-[10px] tracking-normal text-bone">
                  {count}
                </span>
              )}
            </OpenSheetButton>
            <ResultCount total={total} className="hidden text-[13px] text-muted lg:block" />

            <SortSelect form={FORM_ID} value={filters.sort} />
          </div>
        </StickyFilterBar>

        <ResultCount total={total} className="mt-4 text-[12px] text-muted lg:hidden" />

        {/* Active filters */}
        {chips.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 lg:mt-4">
            {chips.map((c) => (
              <RemoveFilterLink
                key={c.key}
                href={c.href}
                form={FORM_ID}
                target={c.target}
                hideOnClick
                label={`Remove filter ${c.label}`}
                className="group inline-flex items-center gap-2 rounded-full border border-ink/20 bg-paper px-3 py-1.5 text-[12px] transition-colors hover:border-ink"
              >
                {c.label}
                <span aria-hidden className="text-muted group-hover:text-ink">
                  ×
                </span>
              </RemoveFilterLink>
            ))}
            <RemoveFilterLink
              href={clearHref}
              form={FORM_ID}
              target="all"
              className="ml-1 text-[12px] text-muted underline-offset-4 hover:text-ink hover:underline"
            >
              Clear all
            </RemoveFilterLink>
          </div>
        )}

        <div className="mt-8 lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10 xl:gap-14">
          <aside>
            <SheetBackdrop />
            <ShopFilterForm id={FORM_ID} action={basePath} stateKey={filtersToQuery(filters)}>
              {/* Sheet header, small screens only */}
              <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5 lg:hidden">
                <span className="text-[12px] font-medium uppercase tracking-[0.16em]">Filters</span>
                <CloseSheetButton label="Close filters" className="flex h-9 w-9 items-center justify-center">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
                    <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </CloseSheetButton>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-6 lg:overflow-visible lg:p-0" data-lenis-prevent>
                <div className="divide-y divide-line">
                  {facets.map((g) => (
                    <FacetGroupFields key={g.slug} group={g} filters={filters} />
                  ))}
                  <PriceFields filters={filters} range={priceRange} currency={currency} />
                </div>

                {count > 0 && (
                  <RemoveFilterLink
                    href={clearHref}
                    form={FORM_ID}
                    target="all"
                    className="mt-6 inline-block text-[12px] text-muted underline underline-offset-4 lg:hidden"
                  >
                    Clear all filters
                  </RemoveFilterLink>
                )}
              </div>

              {/* Sheet footer, small screens only */}
              <div className="shrink-0 border-t border-line p-4 lg:hidden">
                <SheetDoneButton
                  total={total}
                  className="h-12 w-full bg-ink text-[12px] font-medium uppercase tracking-[0.18em] text-bone"
                />
              </div>
            </ShopFilterForm>
          </aside>

          <ResultsRegion>{children}</ResultsRegion>
        </div>
      </div>
    </ShopFiltersProvider>
  );
}

/** One tag group: checkboxes, or radios for single-select groups. */
function FacetGroupFields({ group, filters }: { group: FacetGroup; filters: ShopFilters }) {
  const selected = filters.tags[group.slug] ?? [];

  return (
    <details open className="group py-5 first:pt-0">
      <GroupSummary>{group.name}</GroupSummary>
      <ul className="mt-4 space-y-2.5">
        {group.options.map((o) => {
          const picked = selected.includes(o.slug);
          const disabled = o.count === 0 && !picked;
          return (
            <li key={o.slug}>
              <label className={cn("flex cursor-pointer items-center gap-3 text-[14px]", disabled && "cursor-default opacity-40")}>
                <input
                  type={group.selection === "single" ? "radio" : "checkbox"}
                  name={group.slug}
                  value={o.slug}
                  defaultChecked={picked}
                  disabled={disabled}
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
  );
}

/** Min/max price. Applied with Enter or Apply, which also submits everything else without JS. */
function PriceFields({
  filters,
  range,
  currency,
}: {
  filters: ShopFilters;
  range: { min: number; max: number };
  currency: string;
}) {
  const symbol = formatMoney(0, currency).replace(/[\d.,\s]/g, "") || "$";

  return (
    <details open className="group py-5">
      <GroupSummary>Price</GroupSummary>
      <div className="mt-4">
        <div className="flex items-center gap-2">
          <PriceInput name="min" label="Minimum price" symbol={symbol} value={filters.min} placeholder={range.min} />
          <span className="text-muted">–</span>
          <PriceInput name="max" label="Maximum price" symbol={symbol} value={filters.max} placeholder={range.max} />
        </div>
        <button
          type="submit"
          className="mt-3 w-full border border-ink py-2 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors hover:bg-ink hover:text-bone"
        >
          Apply
        </button>
      </div>
    </details>
  );
}

function PriceInput({
  name,
  label,
  symbol,
  value,
  placeholder,
}: {
  name: "min" | "max";
  label: string;
  symbol: string;
  value: number | null;
  placeholder: number;
}) {
  return (
    <label className="flex min-w-0 flex-1 items-center gap-1 border border-line bg-paper px-2 py-1.5 focus-within:border-ink">
      <span className="text-[12px] text-muted">{symbol}</span>
      <input
        type="number"
        name={name}
        inputMode="decimal"
        min={0}
        defaultValue={value ?? ""}
        placeholder={String(placeholder)}
        aria-label={label}
        className="w-full min-w-0 bg-transparent text-[13px] tabular-nums outline-none"
      />
    </label>
  );
}

function GroupSummary({ children }: { children: React.ReactNode }) {
  return (
    <summary className="flex cursor-pointer list-none items-center justify-between text-[12px] font-medium uppercase tracking-[0.16em] [&::-webkit-details-marker]:hidden">
      {children}
      <span aria-hidden className="text-muted transition-transform group-open:rotate-45">
        +
      </span>
    </summary>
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
