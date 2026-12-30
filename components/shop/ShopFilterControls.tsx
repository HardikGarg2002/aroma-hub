"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState, useTransition } from "react";
import { cn } from "@/lib/cn";
import { SORTS, type SortValue } from "@/lib/shop-filters";

/**
 * Client enhancements for the shop filters. ShopBrowser renders the filters as
 * a plain GET form, so they work before (and without) JavaScript: submitting
 * loads e.g. /shop?mood=fresh-clean&family=floral and the server filters.
 *
 * With JavaScript, these pieces make it feel instant:
 *  - any change submits the form, and the submission becomes a client
 *    navigation instead of a full page load;
 *  - the form's own inputs are the source of truth for what's selected, so a
 *    second click made before the server answers builds on the first;
 *  - while the server works, the grid dims and the count reads "Updating…".
 */

interface ShopFiltersState {
  pending: boolean;
  navigate: (url: string) => void;
  sheetOpen: boolean;
  setSheetOpen: (open: boolean) => void;
}

const ShopFiltersContext = createContext<ShopFiltersState | null>(null);

function useShopFilters() {
  const state = useContext(ShopFiltersContext);
  if (!state) throw new Error("Shop filter controls must be rendered inside ShopFiltersProvider.");
  return state;
}

export function ShopFiltersProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [sheetOpen, setSheetOpen] = useState(false);

  const navigate = (url: string) => startTransition(() => router.push(url, { scroll: false }));

  // Small screens: the filter panel is a slide-in sheet. Lock the page behind
  // it and close it on Escape.
  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheetOpen(false);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [sheetOpen]);

  return (
    <ShopFiltersContext value={{ pending, navigate, sheetOpen, setSheetOpen }}>{children}</ShopFiltersContext>
  );
}

/** Builds the canonical URL for the form's current state: comma-joined groups, sort last, defaults left out. */
function urlFor(form: HTMLFormElement) {
  const data = new FormData(form);
  const query = new URLSearchParams();
  const last = ["min", "max", "sort"];
  const keys = [...new Set(data.keys())].sort((a, b) => last.indexOf(a) - last.indexOf(b));

  for (const key of keys) {
    const values = data
      .getAll(key)
      .map((v) => String(v).trim())
      .filter(Boolean);
    if (!values.length || (key === "sort" && values[0] === "featured")) continue;
    query.set(key, values.join(","));
  }

  // A range typed backwards is still a range.
  const min = Number(query.get("min"));
  const max = Number(query.get("max"));
  if (query.has("min") && query.has("max") && min > max) {
    query.set("min", String(max));
    query.set("max", String(min));
  }

  const qs = query.toString().replace(/%2C/g, ",");
  return `${form.getAttribute("action") ?? ""}${qs ? `?${qs}` : ""}`;
}

/** Each radio group's ticked value, read from the DOM. */
function tickedRadios(form: HTMLFormElement) {
  const ticked: Record<string, string | null> = {};
  for (const input of form.querySelectorAll<HTMLInputElement>('input[type="radio"]')) {
    ticked[input.name] ??= null;
    if (input.checked) ticked[input.name] = input.value;
  }
  return ticked;
}

/**
 * The filter form. On large screens it's the sticky sidebar; on small screens
 * the same element is a slide-in sheet, so the controls exist once.
 *
 * `stateKey` identifies the filters the server applied. When it changes and
 * nothing else is in flight, the form resets to the server's values, which
 * covers back/forward and links that change the filters from outside.
 */
export function ShopFilterForm({
  id,
  action,
  stateKey,
  children,
}: {
  id: string;
  action: string;
  stateKey: string;
  children: React.ReactNode;
}) {
  const { pending, navigate, sheetOpen } = useShopFilters();
  const formRef = useRef<HTMLFormElement>(null);
  // Which radio was ticked as of the last submission, so clicking it again can clear it.
  const radios = useRef<Record<string, string | null>>({});

  useEffect(() => {
    const form = formRef.current;
    if (!form || pending) return;
    form.reset();
    radios.current = tickedRadios(form);
  }, [stateKey, pending]);

  const onChange = (e: React.FormEvent<HTMLFormElement>) => {
    // Prices apply on submit (Enter or Apply), not on every keystroke.
    if (e.target instanceof HTMLInputElement && e.target.type === "number") return;
    e.currentTarget.requestSubmit();
  };

  const onClick = (e: React.MouseEvent<HTMLFormElement>) => {
    const input = e.target;
    if (!(input instanceof HTMLInputElement) || input.type !== "radio") return;
    // Radios can't be un-ticked natively; clicking the ticked one clears it.
    // (A newly ticked radio fires `change` after this, which submits.)
    if (radios.current[input.name] === input.value) {
      input.checked = false;
      e.currentTarget.requestSubmit();
    }
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    radios.current = tickedRadios(e.currentTarget);
    navigate(urlFor(e.currentTarget));
  };

  return (
    <form
      ref={formRef}
      id={id}
      action={action}
      method="get"
      onChange={onChange}
      onClick={onClick}
      onSubmit={onSubmit}
      role={sheetOpen ? "dialog" : undefined}
      aria-modal={sheetOpen || undefined}
      aria-label="Filters"
      // The sheet (small screens) and the sidebar (large) scroll on their own, natively.
      data-lenis-prevent
      className={cn(
        // Small screens: an off-canvas sheet.
        "fixed inset-y-0 left-0 z-[96] flex w-[min(88vw,380px)] flex-col bg-bone transition-[translate,visibility] duration-[450ms] ease-out-expo",
        sheetOpen ? "visible translate-x-0" : "invisible -translate-x-full",
        // Large screens: the sticky sidebar. It pins just under the header and
        // follows it in and out (the header publishes --header-offset), and it
        // never runs past the bottom of the viewport: when the groups are taller
        // than the space, the sidebar scrolls by itself, so Season and Price stay
        // reachable instead of hanging off-screen until the grid ends.
        "lg:visible lg:sticky lg:top-[calc(var(--header-offset,0px)+1.5rem)] lg:z-auto lg:block lg:w-auto lg:translate-x-0 lg:bg-transparent",
        "lg:max-h-[calc(100dvh-var(--header-offset,0px)-3rem)] lg:overflow-y-auto lg:pr-3 lg:[scrollbar-width:thin]",
        "lg:transition-[top,max-height] lg:duration-500",
      )}
    >
      {children}
    </form>
  );
}

/** The dimmed backdrop behind the small-screen sheet. */
export function SheetBackdrop() {
  const { sheetOpen, setSheetOpen } = useShopFilters();
  return (
    <div
      aria-hidden
      onClick={() => setSheetOpen(false)}
      className={cn(
        "fixed inset-0 z-[95] bg-ink/40 transition-opacity duration-300 lg:hidden",
        sheetOpen ? "opacity-100" : "pointer-events-none opacity-0",
      )}
    />
  );
}

/** "Filters (2)": opens the small-screen sheet. */
export function OpenSheetButton({ className, children }: { className?: string; children: React.ReactNode }) {
  const { setSheetOpen } = useShopFilters();
  return (
    <button type="button" onClick={() => setSheetOpen(true)} aria-haspopup="dialog" className={className}>
      {children}
    </button>
  );
}

export function CloseSheetButton({
  className,
  label,
  children,
}: {
  className?: string;
  label?: string;
  children: React.ReactNode;
}) {
  const { setSheetOpen } = useShopFilters();
  return (
    <button type="button" onClick={() => setSheetOpen(false)} aria-label={label} className={className}>
      {children}
    </button>
  );
}

/** "Show 12 results", or "Updating…" while they load. Closes the sheet. */
export function SheetDoneButton({ total, className }: { total: number; className?: string }) {
  const { pending, setSheetOpen } = useShopFilters();
  return (
    <button type="button" onClick={() => setSheetOpen(false)} className={className}>
      {pending ? "Updating…" : `Show ${total} ${total === 1 ? "result" : "results"}`}
    </button>
  );
}

/** "12 fragrances", or "Updating…" while new results load. */
export function ResultCount({ total, className }: { total: number; className?: string }) {
  const { pending } = useShopFilters();
  return (
    <p className={className} aria-live="polite">
      {pending ? "Updating…" : `${total} ${total === 1 ? "fragrance" : "fragrances"}`}
    </p>
  );
}

/**
 * Below lg, keeps the Filters | Sort bar on screen while the grid scrolls:
 * it pins just under the site header, and to the very top while the header
 * is retracted (the header publishes --header-offset). It runs edge to edge
 * so products don't show in the gutters beside it, and gains a soft shadow
 * once pinned. On lg and up it's a plain block: the sidebar is sticky there.
 */
export function StickyFilterBar({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const check = () => {
      frame = 0;
      const top = parseFloat(getComputedStyle(el).top) || 0;
      // Pinned once its box reaches its sticky line (with a pixel of slack).
      setStuck(window.scrollY > 0 && el.getBoundingClientRect().top <= top + 1);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        "sticky top-[var(--header-offset,0px)] z-40 -mx-5 bg-bone px-5 transition-[top,box-shadow] duration-500 ease-out-expo md:-mx-10 md:px-10",
        stuck && "shadow-[0_10px_24px_-18px_rgb(20_18_15/0.35)]",
        "lg:static lg:mx-0 lg:bg-transparent lg:px-0 lg:shadow-none",
      )}
    >
      {children}
    </div>
  );
}

/** The product grid's wrapper: dimmed and inert while new results load. */
export function ResultsRegion({ children }: { children: React.ReactNode }) {
  const { pending } = useShopFilters();
  return (
    <div className={cn("transition-opacity duration-300", pending && "pointer-events-none opacity-50")} aria-busy={pending}>
      {children}
    </div>
  );
}

/**
 * Sort order. It sits in the toolbar, outside the form, and joins it through
 * the `form` attribute. Without JS, the form's Apply button submits it.
 */
export function SortSelect({ form, value }: { form: string; value: SortValue }) {
  const { pending } = useShopFilters();
  const ref = useRef<HTMLSelectElement>(null);
  // What the small-screen button shows. Follows the select, so it updates on
  // tap without waiting for the server.
  const [shown, setShown] = useState<string>(value);

  // React only applies a select's defaultValue on mount, so keep the default
  // in step with the applied sort by hand: form.reset() then restores it.
  useEffect(() => {
    const select = ref.current;
    if (!select || pending) return;
    for (const option of select.options) option.defaultSelected = option.value === value;
    select.value = value;
    setShown(value);
  }, [value, pending]);

  const label = (SORTS.find((s) => s.value === shown) ?? SORTS[0]).short;

  return (
    <label
      className={cn(
        // Small screens: the whole half of the bar is the control. The real
        // select is stretched over it, invisible, so a tap opens the native picker.
        "relative flex h-12 min-w-0 items-center justify-center gap-2 px-3 transition-colors active:bg-ink/5 has-[select:focus-visible]:bg-ink/5",
        // Large screens: a plain "Sort [select]" pair.
        "lg:h-auto lg:gap-3 lg:px-0 lg:active:bg-transparent lg:has-[select:focus-visible]:bg-transparent",
      )}
    >
      <span className="hidden shrink-0 text-[12px] uppercase tracking-[0.14em] text-muted lg:inline">Sort</span>
      <svg viewBox="0 0 24 24" className="size-4 shrink-0 lg:hidden" fill="none" aria-hidden>
        <path
          d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span aria-hidden className="truncate text-[13px] lg:hidden">
        {label}
      </span>
      <svg viewBox="0 0 24 24" className="size-3.5 shrink-0 lg:hidden" fill="none" aria-hidden>
        <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <select
        ref={ref}
        name="sort"
        form={form}
        aria-label="Sort"
        defaultValue={value}
        onChange={(e) => {
          setShown(e.currentTarget.value);
          e.currentTarget.form?.requestSubmit();
        }}
        className={cn(
          // 16px stops iOS zooming in when the select takes focus.
          "absolute inset-0 cursor-pointer appearance-none opacity-0 text-[16px]",
          "lg:static lg:appearance-auto lg:border-b lg:border-ink/30 lg:bg-transparent lg:py-1 lg:pr-1 lg:text-[13px] lg:opacity-100 lg:focus:border-ink lg:focus:outline-none",
        )}
      >
        {SORTS.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/** What a chip or "Clear all" removes: matching inputs, or every filter. */
export type FilterTarget = { name: string; value?: string }[] | "all";

/**
 * A link that removes filters: an active-filter chip, or "Clear all". Its
 * `href` is the server-built URL without them, which is what it follows with
 * no JS. With JS it clears the matching form inputs and submits, so it also
 * composes with any change still in flight. Chips hide the moment they're
 * clicked.
 */
export function RemoveFilterLink({
  href,
  form,
  target,
  hideOnClick = false,
  className,
  label,
  children,
}: {
  href: string;
  form: string;
  target: FilterTarget;
  hideOnClick?: boolean;
  className?: string;
  label?: string;
  children: React.ReactNode;
}) {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;

  const onClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = document.getElementById(form);
    // Modified clicks (new tab etc.) and a missing form: let the link do its job.
    if (!(el instanceof HTMLFormElement) || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();

    for (const input of el.querySelectorAll<HTMLInputElement>("input")) {
      const matches =
        target === "all" ||
        target.some((t) => t.name === input.name && (t.value === undefined || t.value === input.value));
      if (!matches) continue;
      if (input.type === "checkbox" || input.type === "radio") input.checked = false;
      else input.value = "";
    }
    if (hideOnClick) setHidden(true);
    el.requestSubmit();
  };

  return (
    <a href={href} onClick={onClick} aria-label={label} className={className}>
      {children}
    </a>
  );
}
