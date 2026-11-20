import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { requireAdmin } from "@/lib/admin/auth";
import { listCollections } from "@/lib/admin/collections";
import { readSettings } from "@/lib/admin/settings";
import { SETTINGS_DEFAULTS } from "@/types/settings";

export const metadata: Metadata = { title: "Storefront" };

export default async function AdminSettingsPage() {
  await requireAdmin();

  const [collections, loaded] = await Promise.all([
    listCollections(),
    readSettings().then(
      (settings) => ({ settings, error: null }),
      (error: unknown) => ({ settings: SETTINGS_DEFAULTS, error: String(error) }),
    ),
  ]);

  return (
    <>
      <AdminPageHeader
        title="Storefront"
        description="WhatsApp, promotions and homepage sections. Changes go live as soon as you save."
      />

      {loaded.error && (
        <p role="alert" className="mt-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          Settings couldn&apos;t be loaded, so defaults are shown. Run{" "}
          <code className="font-mono">supabase/migrations/0006_merchandising.sql</code> in the Supabase SQL editor,
          then reload.
        </p>
      )}

      <SettingsForm
        settings={loaded.settings}
        collections={collections.filter((c) => c.is_active).map((c) => ({ id: c.id, name: c.name, slug: c.slug }))}
      />
    </>
  );
}
