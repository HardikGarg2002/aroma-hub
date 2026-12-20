import type { SeriesPoint } from "@/lib/admin/analytics";
import { formatMoney } from "@/lib/admin/format";

/**
 * The sales series as a collapsible table: the accessible, exact-figures
 * companion to SalesChart. Static, so it stays a server component.
 */
export function SalesTable({
  series,
  currency,
  granularity,
}: {
  series: SeriesPoint[];
  currency: string;
  granularity: "hour" | "day" | "week";
}) {
  return (
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer text-xs text-muted hover:text-ink">View as table</summary>
      <div className="mt-2 max-h-64 overflow-y-auto rounded-md border border-line">
        <table className="w-full text-left text-xs">
          <thead className="sticky top-0 bg-bone text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">{granularity === "hour" ? "Hour" : granularity === "week" ? "Week of" : "Date"}</th>
              <th className="px-3 py-2 text-right font-medium">Orders</th>
              <th className="px-3 py-2 text-right font-medium">Sales</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {series.map((p) => (
              <tr key={p.key}>
                <td className="px-3 py-1.5">{p.title}</td>
                <td className="px-3 py-1.5 text-right tabular-nums">{p.orders}</td>
                <td className="px-3 py-1.5 text-right tabular-nums">{formatMoney(p.sales, currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
