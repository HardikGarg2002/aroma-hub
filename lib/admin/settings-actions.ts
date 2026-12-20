"use server";

import { revalidatePath, updateTag } from "next/cache";
import { SETTINGS_TAG } from "@/lib/cache-tags";
import { normalizeCouponCode } from "@/lib/coupons";
import type { SiteSettings } from "@/types/settings";
import { requireAdmin } from "./auth";
import { getCouponByCode } from "./coupons";
import { writeSettings } from "./settings";

export type SettingsFormState =
  | {
      /** Keyed by "section.key", e.g. "whatsapp.number"; "form" for the rest. */
      errors: Record<string, string>;
      /** What was submitted, so a failed save keeps the admin's edits. */
      values: SiteSettings;
      saved?: false;
    }
  | { saved: true; values: SiteSettings; errors?: undefined }
  | undefined;

/** Internal path ("/shop") or absolute http(s) URL. */
const isHref = (v: string) => /^\/(?!\/)/.test(v) || /^https?:\/\//i.test(v);
const isUrl = (v: string) => /^https?:\/\//i.test(v);

export async function saveSettings(_prev: SettingsFormState, formData: FormData): Promise<SettingsFormState> {
  await requireAdmin();

  const text = (key: string) => String(formData.get(key) ?? "").trim();
  const on = (key: string) => formData.get(key) === "on";
  const lines = (key: string) =>
    text(key)
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

  const values: SiteSettings = {
    whatsapp: {
      enabled: on("whatsapp.enabled"),
      number: text("whatsapp.number").replace(/\D/g, ""),
      floating: on("whatsapp.floating"),
      general_message: text("whatsapp.general_message"),
      product_message: text("whatsapp.product_message"),
    },
    announcement: {
      enabled: on("announcement.enabled"),
      messages: lines("announcement.messages").slice(0, 6),
    },
    promo_banner: {
      enabled: on("promo_banner.enabled"),
      eyebrow: text("promo_banner.eyebrow"),
      title: text("promo_banner.title"),
      body: text("promo_banner.body"),
      cta_label: text("promo_banner.cta_label"),
      cta_href: text("promo_banner.cta_href"),
      coupon_code: normalizeCouponCode(text("promo_banner.coupon_code")),
      image_url: text("promo_banner.image_url"),
      ends_at: text("promo_banner.ends_at"),
    },
    popup: {
      enabled: on("popup.enabled"),
      title: text("popup.title"),
      body: text("popup.body"),
      coupon_code: normalizeCouponCode(text("popup.coupon_code")),
      cta_label: text("popup.cta_label"),
      cta_href: text("popup.cta_href"),
      image_url: text("popup.image_url"),
      delay_seconds: Number(text("popup.delay_seconds") || "0"),
    },
    homepage: {
      mood_title: text("homepage.mood_title"),
      mood_intro: text("homepage.mood_intro"),
      signature_collection_id: text("homepage.signature_collection_id"),
      signature_title: text("homepage.signature_title"),
      signature_intro: text("homepage.signature_intro"),
      bestsellers_title: text("homepage.bestsellers_title"),
      bestsellers_intro: text("homepage.bestsellers_intro"),
    },
  };

  const errors: Record<string, string> = {};

  // WhatsApp
  const digits = values.whatsapp.number.length;
  if (values.whatsapp.enabled && (digits < 8 || digits > 15)) {
    errors["whatsapp.number"] = "Enter the full number with country code, e.g. 1 416 555 1234.";
  }

  // Announcement bar
  if (values.announcement.enabled && values.announcement.messages.length === 0) {
    errors["announcement.messages"] = "Add at least one message, or switch the bar off.";
  }
  if (values.announcement.messages.some((m) => m.length > 90)) {
    errors["announcement.messages"] = "Keep each message under 90 characters so it fits on phones.";
  }

  // Promo banner and popup share the CTA/coupon/image rules.
  for (const section of ["promo_banner", "popup"] as const) {
    const v = values[section];
    if (v.enabled && !v.title) errors[`${section}.title`] = "A title is required while this is switched on.";
    if (v.cta_href && !isHref(v.cta_href)) errors[`${section}.cta_href`] = "Use a path like /shop or a full https:// link.";
    if (v.cta_label && !v.cta_href) errors[`${section}.cta_href`] = "Add where the button should go.";
    if (v.image_url && !isUrl(v.image_url)) errors[`${section}.image_url`] = "Must be an http(s) URL.";
    if (v.coupon_code) {
      const coupon = await getCouponByCode(v.coupon_code);
      if (!coupon?.is_active) {
        errors[`${section}.coupon_code`] = "No active coupon has this code. Create it under Coupons first.";
      }
    }
  }

  if (values.promo_banner.ends_at && Number.isNaN(Date.parse(values.promo_banner.ends_at))) {
    errors["promo_banner.ends_at"] = "Enter a valid end date and time.";
  }

  if (!Number.isInteger(values.popup.delay_seconds) || values.popup.delay_seconds < 0 || values.popup.delay_seconds > 120) {
    errors["popup.delay_seconds"] = "Enter a whole number of seconds from 0 to 120.";
  }

  if (Object.keys(errors).length > 0) return { errors, values };

  try {
    await writeSettings(values);
  } catch (error) {
    console.error("[settings] save failed:", error);
    return {
      errors: {
        form: "Couldn't save. If this is the first time, run supabase/migrations/0006_merchandising.sql.",
      },
      values,
    };
  }

  // Header, footer widgets and homepage sections all read these.
  // Storefront reads are cached (`use cache`); expire them so this change shows at once.
  updateTag(SETTINGS_TAG);
  revalidatePath("/", "layout");
  return { saved: true, values };
}
