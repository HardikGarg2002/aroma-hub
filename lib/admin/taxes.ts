import { PROVINCES, round2, taxRate } from "@/lib/checkout/pricing";
import { dayKey, RANGES, type RangeKey } from "@/lib/admin/analytics";
import type { OrderTaxRecord } from "@/types/admin";

/**
 * Tax report for the admin taxes page. Pure: pass the orders and "now".
 *
 * Rates themselves live in lib/checkout/pricing.ts; this only explains them
 * and adds up what orders recorded.
 */

/** One component of a province's combined rate, e.g. GST 5%. */
export interface TaxPart {
  label: "GST" | "HST" | "PST" | "RST" | "QST";
  rate: number;
}

/**
 * How each combined rate splits into federal and provincial parts. Display
 * only: checkout charges the combined rate from PROVINCES. If a rate there
 * changes and this isn't updated, taxParts() stops returning the split rather
 * than show one that no longer adds up.
 */
const PARTS: Record<string, TaxPart[]> = {
  AB: [{ label: "GST", rate: 0.05 }],
  BC: [{ label: "GST", rate: 0.05 }, { label: "PST", rate: 0.07 }],
  MB: [{ label: "GST", rate: 0.05 }, { label: "RST", rate: 0.07 }],
  NB: [{ label: "HST", rate: 0.15 }],
  NL: [{ label: "HST", rate: 0.15 }],
  NS: [{ label: "HST", rate: 0.14 }],
  NT: [{ label: "GST", rate: 0.05 }],
  NU: [{ label: "GST", rate: 0.05 }],
  ON: [{ label: "HST", rate: 0.13 }],
  PE: [{ label: "HST", rate: 0.15 }],
  QC: [{ label: "GST", rate: 0.05 }, { label: "QST", rate: 0.09975 }],
  SK: [{ label: "GST", rate: 0.05 }, { label: "PST", rate: 0.06 }],
  YT: [{ label: "GST", rate: 0.05 }],
};

/** The split of a province's rate, or null if unknown or out of step with the charged rate. */
export function taxParts(code: string): TaxPart[] | null {
  const parts = PARTS[code];
  if (!parts) return null;
  const sum = parts.reduce((s, p) => s + p.rate, 0);
  return Math.abs(sum - taxRate(code)) < 1e-9 ? parts : null;
}

/** "13%", "14.975%" */
export const formatRate = (rate: number) => `${Number((rate * 100).toFixed(3))}%`;

/** Same rule as sales on the dashboard: cancelled and refunded orders didn't collect tax. */
export const collectsTax = (o: Pick<OrderTaxRecord, "status" | "payment_status">) =>
  o.status !== "cancelled" && o.payment_status !== "refunded";

/** What tax is charged on: the subtotal after discount, plus shipping. */
export const taxableAmount = (o: Pick<OrderTaxRecord, "subtotal" | "discount" | "shipping">) =>
  round2(o.subtotal - o.discount + o.shipping);

export interface ProvinceTaxRow {
  code: string;
  name: string;
  /** Rate checkout charges today; null for an address outside PROVINCES. */
  rate: number | null;
  parts: TaxPart[] | null;
  orders: number;
  taxable: number;
  collected: number;
  /** What these orders would owe at today's rate. */
  expected: number;
}

export interface TaxReport {
  /** First day of the period, "YYYY-MM-DD"; null for all time. */
  from: string | null;
  currency: string;
  totals: { orders: number; taxable: number; collected: number; excluded: number };
  /** Every province, those with orders first by tax collected; then any unknown codes. */
  rows: ProvinceTaxRow[];
}

const DAY = 86_400_000;

/** Fetch orders from here for a range (null = all), with a spare day for timezones. */
export function taxOrdersSince(range: RangeKey, now = new Date()): string | null {
  const days = RANGES[range].days;
  return days ? new Date(now.getTime() - (days + 1) * DAY).toISOString() : null;
}

export function computeTaxReport(records: OrderTaxRecord[], range: RangeKey, now = new Date()): TaxReport {
  const days = RANGES[range].days;
  // Day arithmetic on the store-time key, as the dashboard does.
  const from = days
    ? new Date(Date.parse(`${dayKey(now)}T00:00:00Z`) - (days - 1) * DAY).toISOString().slice(0, 10)
    : null;
  const inPeriod = records.filter((o) => !from || dayKey(o.created_at) >= from);
  const taxed = inPeriod.filter(collectsTax);

  const rows = new Map<string, ProvinceTaxRow>(
    PROVINCES.map((p) => [
      p.code,
      { code: p.code, name: p.name, rate: p.tax, parts: taxParts(p.code), orders: 0, taxable: 0, collected: 0, expected: 0 },
    ]),
  );

  for (const o of taxed) {
    const code = o.province || "—";
    let row = rows.get(code);
    if (!row) {
      row = { code, name: o.province ? `Unknown (${o.province})` : "No province", rate: null, parts: null, orders: 0, taxable: 0, collected: 0, expected: 0 };
      rows.set(code, row);
    }
    const taxable = taxableAmount(o);
    row.orders += 1;
    row.taxable = round2(row.taxable + taxable);
    row.collected = round2(row.collected + o.tax);
    row.expected = round2(row.expected + round2(taxable * (row.rate ?? 0)));
  }

  const sorted = [...rows.values()].sort(
    (a, b) => Number(b.orders > 0) - Number(a.orders > 0) || b.collected - a.collected || a.name.localeCompare(b.name),
  );

  return {
    from,
    currency: taxed[0]?.currency ?? records[0]?.currency ?? "CAD",
    totals: {
      orders: taxed.length,
      taxable: round2(taxed.reduce((s, o) => s + taxableAmount(o), 0)),
      collected: round2(taxed.reduce((s, o) => s + o.tax, 0)),
      excluded: inPeriod.length - taxed.length,
    },
    rows: sorted,
  };
}
