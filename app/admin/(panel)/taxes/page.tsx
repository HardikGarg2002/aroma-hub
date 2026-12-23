import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { StatTile } from "@/components/admin/dashboard/StatTile";
import { TaxCalculator } from "@/components/admin/TaxCalculator";
import { requireAdmin } from "@/lib/admin/auth";
import { DEFAULT_RANGE, RANGES, isRangeKey, type RangeKey } from "@/lib/admin/analytics";
import { formatMoney } from "@/lib/admin/format";
import { listOrderTaxSince } from "@/lib/admin/orders";
import { computeTaxReport, formatRate, taxOrdersSince } from "@/lib/admin/taxes";
import { getShippingRules } from "@/lib/shipping";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Taxes" };

export default async function AdminTaxesPage({ searchParams }: PageProps<"/admin/taxes">) {
  await requireAdmin();
  const { range: raw } = await searchParams;
  const range: RangeKey = isRangeKey(raw) ? raw : DEFAULT_RANGE;

  const now = new Date();
  const [records, rules] = await Promise.all([listOrderTaxSince(taxOrdersSince(range, now)), getShippingRules()]);
  const report = computeTaxReport(records, range, now);
  const money = (n: number) => formatMoney(n, report.currency);
  const { totals } = report;
  const effective = totals.taxable ? totals.collected / totals.taxable : 0;
  // A cent per order of rounding slack; beyond that the order was taxed at another rate.
  const differs = (r: (typeof report.rows)[number]) => r.orders > 0 && Math.abs(r.collected - r.expected) > 0.01 * r.orders;

  return (
    <>
      <AdminPageHeader
        title="Taxes"
        description="How sales tax is charged at checkout, and how much orders have collected."
      />

      <nav aria-label="Date range" className="mt-6 flex flex-wrap gap-2">
        {(Object.keys(RANGES) as RangeKey[]).map((key) => (
          <Link
            key={key}
            href={key === DEFAULT_RANGE ? "/admin/taxes" : `/admin/taxes?range=${key}`}
            aria-current={key === range ? "page" : undefined}
            className={cn(
              "rounded-full border px-3 py-1 text-sm transition-colors",
              key === range ? "border-ink bg-ink text-bone" : "border-line text-ink-soft hover:border-ink",
            )}
          >
            {RANGES[key].label}
          </Link>
        ))}
      </nav>

      <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatTile hero label="Tax collected" value={money(totals.collected)} current={totals.collected} />
        <StatTile label="Taxable sales" value={money(totals.taxable)} current={totals.taxable} />
        <StatTile label="Effective rate" value={`${(effective * 100).toFixed(1)}%`} current={effective} />
        <StatTile label="Taxed orders" value={totals.orders.toLocaleString("en-CA")} current={totals.orders} />
      </div>
      <p className="mt-2 text-xs text-muted">
        Amounts as recorded on each order. Cancelled and refunded orders are left out
        {totals.excluded > 0 && ` (${totals.excluded} in this period)`}.
      </p>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card title="How tax is worked out">
          <ol className="space-y-4 text-sm">
            <Step n={1} title="Find the taxable amount">
              Subtotal, minus any coupon, plus shipping. Shipping is taxed too.
              <Formula>taxable = subtotal − discount + shipping</Formula>
            </Step>
            <Step n={2} title="Apply the province's rate">
              The rate depends on the province the order ships to: GST, HST or GST plus provincial tax, combined
              into one rate (table below). The result is rounded to the cent.
              <Formula>tax = round(taxable × rate)</Formula>
            </Step>
            <Step n={3} title="Add it to the total">
              <Formula>total = taxable + tax</Formula>
            </Step>
          </ol>
          <ul className="mt-5 space-y-1.5 border-t border-line pt-4 text-xs text-muted">
            <li>• Until the customer picks a province, checkout shows tax as pending and charges none.</li>
            <li>• The server recalculates tax when it prices the order, so a changed browser total is never charged.</li>
            <li>• Each order stores the tax it was charged, so changing a rate never rewrites past orders.</li>
          </ul>
        </Card>

        <Card title="Try an order" subtitle="Uses checkout's own maths and today's shipping rates">
          <TaxCalculator rules={rules} currency={report.currency} />
        </Card>
      </div>

      <section className="mt-4 min-w-0 rounded-lg border border-line bg-paper">
        <div className="flex flex-wrap items-baseline justify-between gap-3 px-5 pt-5">
          <h2 className="font-sans text-sm font-medium tracking-normal">
            Rates and tax collected by province
            <span className="ml-2 font-normal text-muted">{RANGES[range].label}</span>
          </h2>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-y border-line bg-bone/60 text-left text-xs text-muted">
              <tr>
                <th scope="col" className="px-5 py-2.5 font-medium">Province</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Made up of</th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">Rate</th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">Orders</th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">Taxable</th>
                <th scope="col" className="px-5 py-2.5 text-right font-medium">Collected</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {report.rows.map((r) => (
                <tr key={r.code} className={r.orders === 0 ? "text-muted" : undefined}>
                  <th scope="row" className="px-5 py-2.5 text-left font-normal">
                    <span className="mr-2 inline-block w-7 font-mono text-xs text-muted">{r.code}</span>
                    {r.name}
                  </th>
                  <td className="px-3 py-2.5">
                    {r.parts ? (
                      <span className="flex flex-wrap gap-1">
                        {r.parts.map((p) => (
                          <span key={p.label} className="rounded border border-line px-1.5 py-0.5 text-xs">
                            {p.label} {formatRate(p.rate)}
                          </span>
                        ))}
                      </span>
                    ) : (
                      <span className="text-xs text-muted">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-right font-medium tabular-nums">
                    {r.rate === null ? "—" : formatRate(r.rate)}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{r.orders || "—"}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{r.orders ? money(r.taxable) : "—"}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums">
                    {r.orders ? money(r.collected) : "—"}
                    {differs(r) && (
                      <span className="block text-xs text-amber-700">
                        {money(r.expected)} at today&apos;s rate
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
            {totals.orders > 0 && (
              <tfoot className="border-t border-line font-medium">
                <tr>
                  <th scope="row" colSpan={3} className="px-5 py-2.5 text-left">Total</th>
                  <td className="px-3 py-2.5 text-right tabular-nums">{totals.orders}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{money(totals.taxable)}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums">{money(totals.collected)}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
        <p className="px-5 py-4 text-xs text-muted">
          Where an amount differs from today&apos;s rate, those orders were charged at an earlier rate or entered by
          hand.
        </p>
      </section>

      <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
        <p className="font-medium">Changing a rate</p>
        <p className="mt-1">
          Rates are set in code, in <code className="font-mono text-xs">lib/checkout/pricing.ts</code>, and take effect
          on the next deploy. They are a simplification (one combined rate per province, charged on shipping too).
          Confirm rates and what is taxable with an accountant.
        </p>
      </div>
    </>
  );
}

function Card({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0 rounded-lg border border-line bg-paper p-5">
      <h2 className="mb-4 font-sans text-sm font-medium tracking-normal">
        {title}
        {subtitle && <span className="ml-2 font-normal text-muted">{subtitle}</span>}
      </h2>
      {children}
    </section>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span
        aria-hidden
        className="flex size-6 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-medium text-bone"
      >
        {n}
      </span>
      <div className="min-w-0">
        <p className="font-medium">{title}</p>
        <div className="mt-0.5 text-ink-soft">{children}</div>
      </div>
    </li>
  );
}

function Formula({ children }: { children: React.ReactNode }) {
  return <code className="mt-2 block rounded-md bg-bone/60 px-3 py-2 font-mono text-xs text-ink">{children}</code>;
}
