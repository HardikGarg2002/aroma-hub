"use client";

import { useActionState, useEffect, useState } from "react";
import { saveSettings } from "@/lib/admin/settings-actions";
import type { SiteSettings } from "@/types/settings";
import { cn } from "@/lib/cn";
import { ImageField } from "./ImageField";
import { Field, Section, input } from "./form";

type Props = {
  settings: SiteSettings;
  collections: readonly { id: string; name: string; slug: string }[];
};

export function SettingsForm({ settings, collections }: Props) {
  const [state, action, pending] = useActionState(saveSettings, undefined);
  const values = state?.values ?? settings;
  const errors = state?.errors ?? {};
  const hasErrors = Object.keys(errors).length > 0;

  return (
    // Remount after each save so uncontrolled fields pick up what was stored.
    <form
      key={state?.saved ? JSON.stringify(values) : "form"}
      action={action}
      noValidate
      className="mt-8 grid gap-6 lg:grid-cols-2"
    >
      <div className="space-y-6">
        <Section title="WhatsApp enquiries">
          <Toggle name="whatsapp.enabled" label="Enabled" hint="Shows WhatsApp buttons on the storefront" defaultChecked={values.whatsapp.enabled} />
          <Field label="WhatsApp number" hint="With country code" error={errors["whatsapp.number"]}>
            <input
              name="whatsapp.number"
              defaultValue={values.whatsapp.number}
              inputMode="tel"
              placeholder="1 416 555 1234"
              className={cn(input(errors["whatsapp.number"]), "tabular-nums")}
            />
          </Field>
          <Toggle
            name="whatsapp.floating"
            label="Floating chat button"
            hint="Bottom-right corner of every page"
            defaultChecked={values.whatsapp.floating}
          />
          <Field label="Floating button message" hint="Pre-filled for the customer">
            <input name="whatsapp.general_message" defaultValue={values.whatsapp.general_message} className={input()} />
          </Field>
          <Field label="Product page message" hint="{product}, {size}, {link}">
            <textarea
              name="whatsapp.product_message"
              rows={2}
              defaultValue={values.whatsapp.product_message}
              className={input()}
            />
          </Field>
        </Section>

        <Section title="Announcement bar">
          <Toggle name="announcement.enabled" label="Enabled" hint="Thin bar above the header" defaultChecked={values.announcement.enabled} />
          <Field
            label="Messages"
            hint="One per line, they rotate. Write {free_shipping} for the free-shipping amount from Admin → Shipping, so it stays in step."
            error={errors["announcement.messages"]}
          >
            <textarea
              name="announcement.messages"
              rows={4}
              defaultValue={values.announcement.messages.join("\n")}
              className={input(errors["announcement.messages"])}
            />
          </Field>
        </Section>

        <Section title="Homepage sections">
          <p className="text-xs text-muted">
            Mood tiles are the active tags in the “Mood” group (Admin → Tags), with their images.
          </p>
          <Field label="Mood section title">
            <input name="homepage.mood_title" defaultValue={values.homepage.mood_title} className={input()} />
          </Field>
          <Field label="Mood section intro">
            <textarea name="homepage.mood_intro" rows={2} defaultValue={values.homepage.mood_intro} className={input()} />
          </Field>
          <div className="border-t border-line pt-4" />
          <Field label="Signature scents collection" hint="Up to 4 of its products are shown">
            <select
              name="homepage.signature_collection_id"
              defaultValue={values.homepage.signature_collection_id}
              className={input()}
            >
              <option value="">Automatic (collection with slug “signature”)</option>
              {collections.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Signature title">
            <input name="homepage.signature_title" defaultValue={values.homepage.signature_title} className={input()} />
          </Field>
          <Field label="Signature intro">
            <textarea name="homepage.signature_intro" rows={2} defaultValue={values.homepage.signature_intro} className={input()} />
          </Field>
          <div className="border-t border-line pt-4" />
          <p className="text-xs text-muted">
            Bestsellers are the products ticked as “Bestseller” in each product&apos;s settings.
          </p>
          <Field label="Bestsellers title">
            <input name="homepage.bestsellers_title" defaultValue={values.homepage.bestsellers_title} className={input()} />
          </Field>
          <Field label="Bestsellers intro">
            <textarea name="homepage.bestsellers_intro" rows={2} defaultValue={values.homepage.bestsellers_intro} className={input()} />
          </Field>
        </Section>
      </div>

      <div className="space-y-6">
        <Section title="Homepage promo banner">
          <Toggle name="promo_banner.enabled" label="Enabled" hint="Wide banner under the hero" defaultChecked={values.promo_banner.enabled} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Eyebrow" hint="Small label">
              <input name="promo_banner.eyebrow" defaultValue={values.promo_banner.eyebrow} className={input()} />
            </Field>
            <Field label="Title" error={errors["promo_banner.title"]}>
              <input name="promo_banner.title" defaultValue={values.promo_banner.title} className={input(errors["promo_banner.title"])} />
            </Field>
          </div>
          <Field label="Text">
            <textarea name="promo_banner.body" rows={2} defaultValue={values.promo_banner.body} className={input()} />
          </Field>
          <CtaFields section="promo_banner" values={values.promo_banner} errors={errors} />
          <Field label="Coupon code" hint="Optional, shown with a copy button" error={errors["promo_banner.coupon_code"]}>
            <input
              name="promo_banner.coupon_code"
              defaultValue={values.promo_banner.coupon_code}
              className={cn(input(errors["promo_banner.coupon_code"]), "font-mono uppercase")}
            />
          </Field>
          <EndsAtField defaultValue={values.promo_banner.ends_at} error={errors["promo_banner.ends_at"]} />
          <ImageField
            name="promo_banner.image_url"
            label="Banner image"
            defaultValue={values.promo_banner.image_url}
            error={errors["promo_banner.image_url"]}
            folder="promos"
            previewSize={96}
          />
        </Section>

        <Section title="Offer popup">
          <Toggle name="popup.enabled" label="Enabled" hint="Shown once per visitor until the offer changes" defaultChecked={values.popup.enabled} />
          <Field label="Title" error={errors["popup.title"]}>
            <input name="popup.title" defaultValue={values.popup.title} className={input(errors["popup.title"])} />
          </Field>
          <Field label="Text">
            <textarea name="popup.body" rows={2} defaultValue={values.popup.body} className={input()} />
          </Field>
          <Field label="Coupon code" hint="Optional" error={errors["popup.coupon_code"]}>
            <input
              name="popup.coupon_code"
              defaultValue={values.popup.coupon_code}
              className={cn(input(errors["popup.coupon_code"]), "font-mono uppercase")}
            />
          </Field>
          <CtaFields section="popup" values={values.popup} errors={errors} />
          <Field label="Delay" hint="Seconds after the page opens" error={errors["popup.delay_seconds"]}>
            <input
              name="popup.delay_seconds"
              type="number"
              min={0}
              max={120}
              step={1}
              defaultValue={values.popup.delay_seconds}
              className={cn(input(errors["popup.delay_seconds"]), "tabular-nums")}
            />
          </Field>
          <ImageField
            name="popup.image_url"
            label="Popup image"
            defaultValue={values.popup.image_url}
            error={errors["popup.image_url"]}
            folder="promos"
            previewSize={96}
          />
        </Section>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-6 lg:col-span-2">
        {hasErrors && (
          <p role="alert" className="mr-auto text-sm text-red-700">
            {errors.form ?? "Please fix the highlighted fields."}
          </p>
        )}
        {state?.saved && !pending && (
          <p role="status" className="mr-auto text-sm text-green-800">
            Saved. The storefront is updated.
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

function Toggle({
  name,
  label,
  hint,
  defaultChecked,
}: {
  name: string;
  label: string;
  hint: string;
  defaultChecked: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3">
      <span>
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-xs text-muted">{hint}</span>
      </span>
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-4 accent-ink" />
    </label>
  );
}

function CtaFields({
  section,
  values,
  errors,
}: {
  section: "promo_banner" | "popup";
  values: { cta_label: string; cta_href: string };
  errors: Record<string, string>;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Button label" hint="Optional">
        <input name={`${section}.cta_label`} defaultValue={values.cta_label} className={input()} />
      </Field>
      <Field label="Button link" error={errors[`${section}.cta_href`]}>
        <input
          name={`${section}.cta_href`}
          defaultValue={values.cta_href}
          placeholder="/shop"
          className={input(errors[`${section}.cta_href`])}
        />
      </Field>
    </div>
  );
}

/**
 * The admin picks a local date/time; the form posts it as an absolute ISO
 * instant so the countdown ends at the same moment for every visitor. The
 * local value is filled in after mount, since the server can't know the
 * admin's timezone.
 */
function EndsAtField({ defaultValue, error }: { defaultValue: string; error?: string }) {
  const [local, setLocal] = useState("");

  useEffect(() => {
    if (!defaultValue) return;
    const d = new Date(defaultValue);
    if (Number.isNaN(d.getTime())) return;
    const pad = (n: number) => String(n).padStart(2, "0");
    // Syncing from a prop that needs the browser's timezone; runs once.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocal(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`);
  }, [defaultValue]);

  const iso = local && !Number.isNaN(new Date(local).getTime()) ? new Date(local).toISOString() : "";

  return (
    <Field label="Ends at" hint="Optional — shows a countdown, then hides the banner" error={error}>
      <div className="flex gap-2">
        <input type="datetime-local" value={local} onChange={(e) => setLocal(e.target.value)} className={input(error)} />
        {local && (
          <button type="button" onClick={() => setLocal("")} className="shrink-0 px-2 text-xs text-muted hover:text-ink">
            Clear
          </button>
        )}
      </div>
      <input type="hidden" name="promo_banner.ends_at" value={iso} />
    </Field>
  );
}
