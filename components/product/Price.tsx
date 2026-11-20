import { formatMoney } from "@/lib/admin/format";
import { cn } from "@/lib/cn";

/** Whole-number % off MRP, or null when selling at MRP. Client-safe. */
export function discountPercent(price: number, mrp: number): number | null {
  if (!(mrp > price) || mrp <= 0) return null;
  const pct = Math.round((1 - price / mrp) * 100);
  return pct > 0 ? pct : null;
}

/**
 * Selling price, with the MRP struck through beside it when it's higher.
 * Hook-free, so it renders in server and client components alike.
 */
export function Price({
  price,
  mrp,
  currency,
  size = "sm",
  showSaving = false,
  className,
}: {
  price: number;
  mrp: number;
  currency: string;
  size?: "sm" | "lg";
  /** Adds a "Save 38%" chip (product page). */
  showSaving?: boolean;
  className?: string;
}) {
  const pct = discountPercent(price, mrp);
  const lg = size === "lg";

  return (
    <p className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-1 tabular-nums", className)}>
      {pct !== null && <span className="sr-only">Sale price</span>}
      <span className={cn(lg ? "text-2xl" : "text-[14px]", pct !== null && "text-accent")}>
        {formatMoney(price, currency)}
      </span>
      {pct !== null && (
        <>
          <span className="sr-only">, regular price</span>
          <s className={cn("text-muted", lg ? "text-[15px]" : "text-[12px]")}>{formatMoney(mrp, currency)}</s>
          {showSaving && (
            <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-[0.12em] text-accent">
              Save {pct}%
            </span>
          )}
        </>
      )}
    </p>
  );
}
