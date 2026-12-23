import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ShippingForm } from "@/components/admin/ShippingForm";
import { requireAdmin } from "@/lib/admin/auth";
import { readShippingRules } from "@/lib/shipping/store";
import { SHIPPING_DEFAULTS } from "@/types/shipping";

export const metadata: Metadata = { title: "Shipping" };

export default async function AdminShippingPage() {
  await requireAdmin();

  // Read uncached, so the form always shows what is stored.
  const loaded = await readShippingRules().then(
    (rules) => ({ rules, error: null }),
    (error: unknown) => ({ rules: SHIPPING_DEFAULTS, error: String(error) }),
  );

  return (
    <>
      <AdminPageHeader
        title="Shipping"
        description="Flat rates charged at checkout. Changes go live as soon as you save."
      />

      {loaded.error && (
        <p role="alert" className="mt-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          Shipping rates couldn&apos;t be loaded, so defaults are shown and charged. Run{" "}
          <code className="font-mono">supabase/migrations/0012_shipping.sql</code> in the Supabase SQL editor, then
          reload.
        </p>
      )}

      <ShippingForm rules={loaded.rules} />
    </>
  );
}
