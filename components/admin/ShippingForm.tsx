"use client";

import { useActionState } from "react";
import { cn } from "@/lib/cn";
import { PROVINCES } from "@/lib/checkout/pricing";
import { saveShippingRules, type ShippingFormValues } from "@/lib/shipping/actions";
import { shippingSentence } from "@/lib/shipping/rules";
import type { ShippingRules } from "@/types/shipping";
import { Field, Section, input } from "./form";

export function ShippingForm({ rules }: { rules: ShippingRules }) {
  const [state, action, pending] = useActionState(saveShippingRules, undefined);
  const values: ShippingFormValues = state?.values ?? {
    local_province: rules.local_province,
    local_rate: String(rules.local_rate),
    standard_rate: String(rules.standard_rate),
    free_from: String(rules.free_from),
  };
  const errors = state?.errors ?? {};
  const hasErrors = Object.keys(errors).length > 0;
  const saved: ShippingRules = state?.saved
    ? {
        local_province: values.local_province,
        local_rate: Number(values.local_rate),
        standard_rate: Number(values.standard_rate),
        free_from: Number(values.free_from),
      }
    : rules;

  return (
    // Remount after each save so uncontrolled fields pick up what was stored.
    <form key={state?.saved ? JSON.stringify(values) : "form"} action={action} noValidate className="mt-8 max-w-2xl space-y-6">
      <Section title="Rates">
        <Field label="Local province" hint="Charged the local rate" error={errors.local_province}>
          <select name="local_province" defaultValue={values.local_province} className={input(errors.local_province)}>
            <option value="">None (standard rate everywhere)</option>
            {PROVINCES.map((p) => (
              <option key={p.code} value={p.code}>
                {p.name}
              </option>
            ))}
          </select>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <MoneyField name="local_rate" label="Local rate" value={values.local_rate} error={errors.local_rate} />
          <MoneyField name="standard_rate" label="Other provinces" value={values.standard_rate} error={errors.standard_rate} />
        </div>
      </Section>

      <Section title="Free shipping">
        <MoneyField
          name="free_from"
          label="Free on orders from"
          hint="$, after discounts and before tax; 0 = never free"
          value={values.free_from}
          error={errors.free_from}
        />
      </Section>

      <div className="rounded-lg border border-line bg-bone px-5 py-4 text-sm">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">Shown on the storefront</p>
        <p className="mt-2">{shippingSentence(saved)}</p>
        <p className="mt-2 text-xs text-muted">
          The homepage, product pages and Help page follow these rates. Announcement bar messages are free text: edit them
          under Storefront if they mention shipping.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-6">
        {hasErrors && (
          <p role="alert" className="mr-auto text-sm text-red-700">
            {errors.form ?? "Please fix the highlighted fields."}
          </p>
        )}
        {state?.saved && !pending && (
          <p role="status" className="mr-auto text-sm text-green-800">
            Saved. Checkout uses the new rates now.
          </p>
        )}
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-ink px-5 py-2.5 text-sm font-medium text-bone transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}

function MoneyField({
  name,
  label,
  hint = "$",
  value,
  error,
}: {
  name: keyof ShippingFormValues;
  label: string;
  hint?: string;
  value: string;
  error?: string;
}) {
  return (
    <Field label={label} hint={hint} error={error}>
      <input
        name={name}
        type="number"
        min={0}
        step={0.01}
        inputMode="decimal"
        defaultValue={value}
        className={cn(input(error), "tabular-nums")}
      />
    </Field>
  );
}
