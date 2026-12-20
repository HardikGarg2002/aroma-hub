"use client";

import { useRef, useState, useTransition } from "react";
import { uploadImage } from "@/lib/admin/upload-actions";
import { MAX_UPLOAD_BYTES, UPLOAD_ACCEPT, type UploadFolder } from "@/lib/admin/upload-config";
import { ProductThumb } from "./ProductThumb";
import { Field, input } from "./form";

/**
 * Image picker for admin forms: upload a file (stored in Supabase Storage) or
 * paste a URL. Either way the result is a URL posted under `name`, so the
 * form's save action doesn't change.
 */
export function ImageField({
  name,
  label = "Image",
  defaultValue,
  error,
  folder,
  previewSize = 120,
}: {
  name: string;
  label?: string;
  defaultValue: string;
  error?: string;
  folder: UploadFolder;
  previewSize?: number;
}) {
  const [url, setUrl] = useState(defaultValue);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);

  const onFile = (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    // Checked here too so a big file fails fast instead of after uploading.
    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError("Images must be 5 MB or smaller.");
      return;
    }

    const data = new FormData();
    data.set("file", file);
    data.set("folder", folder);

    startTransition(async () => {
      try {
        const result = await uploadImage(data);
        if ("url" in result) setUrl(result.url);
        else setUploadError(result.error);
      } catch {
        setUploadError("Upload failed. Check your connection and try again.");
      } finally {
        if (fileInput.current) fileInput.current.value = "";
      }
    });
  };

  const preview = previewable(url) ? url : null;

  return (
    <div className="space-y-3">
      <div className="flex items-end gap-4">
        <ProductThumb src={preview} alt="Preview" size={previewSize} />
        <div className="flex flex-col items-start gap-2">
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={pending}
            className="rounded-md border border-line bg-bone/40 px-3 py-2 text-sm font-medium transition-colors hover:border-ink disabled:opacity-60"
          >
            {pending ? "Uploading…" : preview ? "Replace image" : "Upload image"}
          </button>
          {preview && !pending && (
            <button
              type="button"
              onClick={() => setUrl("")}
              className="text-xs text-muted underline-offset-4 hover:text-ink hover:underline"
            >
              Remove
            </button>
          )}
          <input
            ref={fileInput}
            type="file"
            accept={UPLOAD_ACCEPT}
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(e) => onFile(e.target.files?.[0])}
          />
        </div>
      </div>

      <Field label={`${label} URL`} hint="Or paste a link" error={uploadError ?? error}>
        <input
          name={name}
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://…"
          className={input(uploadError ?? error)}
        />
      </Field>
      <p className="text-xs text-muted">JPG, PNG, WebP, AVIF or GIF, up to 5 MB.</p>
    </div>
  );
}

/**
 * Only preview a complete http(s) URL with a host. While a link is being
 * typed ("https://", "https://ima…") next/image would throw on it and take
 * the whole form down.
 */
function previewable(url: string) {
  if (!/^https?:\/\//i.test(url)) return false;
  try {
    return new URL(url).hostname.length > 0;
  } catch {
    return false;
  }
}
