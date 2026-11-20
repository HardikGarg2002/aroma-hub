"use server";

import { requireAdmin } from "./auth";
import { usingSupabase } from "./data-source";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { MAX_UPLOAD_BYTES, type UploadFolder } from "./upload-config";

/** Bucket created by supabase/migrations/0006_merchandising.sql. */
const BUCKET = "product-images";

const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

const FOLDERS: readonly UploadFolder[] = ["products", "collections", "promos", "tags"];

export type UploadResult = { url: string } | { error: string };

/**
 * Store one admin-uploaded image and return its public URL, which the form
 * then saves like a pasted URL. Called on file pick, separately from the
 * form's own save, so a big image never rides along with every save.
 */
export async function uploadImage(formData: FormData): Promise<UploadResult> {
  await requireAdmin();

  const file = formData.get("file");
  const folder = String(formData.get("folder") ?? "products") as UploadFolder;

  if (!(file instanceof File) || file.size === 0) return { error: "Choose an image to upload." };
  const ext = TYPES[file.type];
  if (!ext) return { error: "Use a JPG, PNG, WebP, AVIF or GIF image." };
  if (file.size > MAX_UPLOAD_BYTES) return { error: "Images must be 5 MB or smaller." };
  if (!FOLDERS.includes(folder)) return { error: "Unknown upload folder." };

  if (!usingSupabase) {
    return { error: "Uploads need Supabase Storage. In sample-data mode, paste an image URL instead." };
  }

  const path = `${folder}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  const storage = supabaseAdmin().storage.from(BUCKET);

  const { error } = await storage.upload(path, file, {
    contentType: file.type,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) {
    console.error("[upload] failed:", error.message);
    return { error: `Upload failed: ${error.message}` };
  }

  return { url: storage.getPublicUrl(path).data.publicUrl };
}
