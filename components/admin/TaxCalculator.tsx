"use client";

import { useState } from "react";
import { PROVINCES, round2, taxRate } from "@/lib/checkout/pricing";
import { shippingFor } from "@/lib/shipping/rules";
import { formatMoney } from "@/lib/admin/format";
import type { ShippingRules } from "@/types/shipping";
import { Field, input } from "./form";

/**
 * Try an order and see how checkout would tax it. Uses the same pure
 * functions as checkout (taxRate, shippingFor, round2), so the numbers match
 * what a customer would be charged.
 */
export function TaxCalculator({ rules, currency }: { rules: ShippingRules; currency: string }) {
  const [subtotal, setSubtotal] = useState("120");
  const [discount, setDiscount] = useState("0");
  const [province, setProvince] = useState("ON");

  const sub = Math.max(0, Number(subtotal) || 0);
  const off = Math.min(sub, Math.max(0, Number(discount) || 0));
  const discounted = round2(sub - off);
  const shipping = shippingFor(discounted, province, rules);
  const taxable = round2(discounted + shipping);
  const rate = taxRate(province);
  const tax = round2(taxable * rate);
  const money = (n: number) => formatMoney(n, currency);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Subtotal" hint="$">
          <input type="number" min={0} step="0.01" inputMode="decimal" value={subtotal}
            onChange={(e) => setSubtotal(e.target.value)} className={input()} />
        </Field>
        <Field label="Discount" hint="$">
          <input type="number" min={0} step="0.01" inputMode="decimal" value={discount}
            onChange={(e) => setDiscount(e.target.value)} className={input()} />
        </Field>
        <Field label="Ships to">
          <select value={province} onChange={(e) => setProvince(e.target.value)} className={input()}>
            {PROVINCES.map((p) => (
              <option key={p.code} value={p.code}>
                {p.name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <dl className="divide-y divide-line rounded-md border border-line bg-bone/40 text-sm" aria-live="polite">
        <Line label="Subtotal" value={money(sub)} />
        <Line label="Discount" value={off ? `−${money(off)}` : money(0)} />
        <Line label="Shipping" value={shipping ? money(shipping) : "Free"} />
        <Line label="Taxable amount" value={money(taxable)} strong />
        <Line label={`Tax at ${Number((rate * 100).toFixed(3))}%`} value={money(tax)} />
        <Line label="Customer pays" value={money(round2(taxable + tax))} strong />
      </dl>
    </div>
  );
}

function Line({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between px-4 py-2">
      <dt className={strong ? "font-medium" : "text-muted"}>{label}</dt>
      <dd className={strong ? "font-medium tabular-nums" : "tabular-nums"}>{value}</dd>
    </div>
  );
}
