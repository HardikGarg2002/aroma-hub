"use client";

import { useRef, useState } from "react";
import { uploadImage } from "@/lib/admin/upload-actions";
import { MAX_PRODUCT_IMAGES, MAX_UPLOAD_BYTES, UPLOAD_ACCEPT, isImageUrl } from "@/lib/admin/upload-config";
import { ProductThumb } from "./ProductThumb";
import { Field, input } from "./form";

/**
 * Ordered image list for the product form: upload several files at once or
 * paste links, reorder, remove. Posts one `name` value per image, cover first.
 */
export function ProductImagesField({
  name,
  defaultValue,
  error,
  onUploadingChange,
}: {
  name: string;
  defaultValue: string[];
  error?: string;
  /** Lets the form hold off saving until uploads finish. */
  onUploadingChange: (uploading: boolean) => void;
}) {
  const [urls, setUrls] = useState(defaultValue);
  const [link, setLink] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const room = MAX_PRODUCT_IMAGES - urls.length;
  const full = room <= 0;

  const append = (url: string) => setUrls((list) => (list.includes(url) ? list : [...list, url]));

  const move = (from: number, to: number) =>
    setUrls((list) => {
      const next = [...list];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });

  const addLink = () => {
    const url = link.trim();
    if (!url) return;
    if (!isImageUrl(url)) return setProblem("Enter a full link starting with https://");
    if (full) return setProblem(`Use up to ${MAX_PRODUCT_IMAGES} images.`);
    setProblem(null);
    append(url);
    setLink("");
  };

  const upload = async (picked: File[]) => {
    if (!picked.length) return;
    const problems: string[] = [];
    if (picked.length > room) problems.push(`Only ${room} more would fit, so the rest were skipped.`);

    const files = picked.slice(0, room).filter((file) => {
      // Checked here too so a big file fails fast instead of after uploading.
      if (file.size <= MAX_UPLOAD_BYTES) return true;
      problems.push(`${file.name} is over 5 MB.`);
      return false;
    });

    setProblem(null);
    onUploadingChange(true);
    // One request per file: each stays under the server action size limit, and
    // one failure doesn't lose the others.
    for (const [i, file] of files.entries()) {
      setProgress({ current: i + 1, total: files.length });
      const data = new FormData();
      data.set("file", file);
      data.set("folder", "products");
      try {
        const result = await uploadImage(data);
        if ("url" in result) append(result.url);
        else problems.push(`${file.name}: ${result.error}`);
      } catch {
        problems.push(`${file.name}: upload failed. Check your connection and try again.`);
      }
    }
    setProgress(null);
    onUploadingChange(false);
    setProblem(problems.join(" ") || null);
    if (fileInput.current) fileInput.current.value = "";
  };

  return (
    <div className="space-y-4">
      {urls.length > 0 && (
        <ul className="grid grid-cols-2 gap-3">
          {urls.map((url, i) => (
            <li key={url} className="space-y-1.5">
              <input type="hidden" name={name} value={url} />
              <div className="relative w-fit">
                <ProductThumb src={url} alt={`Image ${i + 1}`} size={120} />
                {i === 0 && (
                  <span className="absolute left-1.5 top-1.5 rounded bg-ink px-1.5 py-0.5 text-[10px] font-medium text-bone">
                    Cover
                  </span>
                )}
              </div>
              <div className="flex w-[120px] items-center justify-between text-xs text-muted">
                <span className="flex gap-1">
                  <MoveButton label={`Move image ${i + 1} earlier`} disabled={i === 0} onClick={() => move(i, i - 1)}>
                    ←
                  </MoveButton>
                  <MoveButton
                    label={`Move image ${i + 1} later`}
                    disabled={i === urls.length - 1}
                    onClick={() => move(i, i + 1)}
                  >
                    →
                  </MoveButton>
                </span>
                <button
                  type="button"
                  aria-label={`Remove image ${i + 1}`}
                  onClick={() => setUrls((list) => list.filter((u) => u !== url))}
                  className="underline-offset-4 hover:text-ink hover:underline"
                >
                  Remove
                </button>
              </div>
              {i > 0 && (
                <button
                  type="button"
                  aria-label={`Make image ${i + 1} the cover`}
                  onClick={() => move(i, 0)}
                  className="text-xs text-muted underline-offset-4 hover:text-ink hover:underline"
                >
                  Make cover
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={() => fileInput.current?.click()}
        disabled={progress !== null || full}
        className="w-full rounded-md border border-dashed border-line bg-bone/40 px-3 py-3 text-sm font-medium transition-colors hover:border-ink disabled:opacity-60"
      >
        {progress ? `Uploading ${progress.current} of ${progress.total}…` : "Upload images"}
      </button>
      <input
        ref={fileInput}
        type="file"
        multiple
        accept={UPLOAD_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => upload([...(e.target.files ?? [])])}
      />

      <Field label="Image URL" hint="Or paste a link" error={problem ?? error}>
        <div className="flex gap-2">
          <input
            // Same name as the list, so a link that was pasted but never added is still saved.
            name={name}
            type="url"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              addLink();
            }}
            placeholder="https://…"
            className={input(problem ?? error)}
          />
          <button
            type="button"
            onClick={addLink}
            disabled={!link.trim()}
            className="shrink-0 rounded-md border border-line px-3 text-sm font-medium transition-colors hover:border-ink disabled:opacity-40"
          >
            Add
          </button>
        </div>
      </Field>
      <p className="text-xs text-muted">
        Up to {MAX_PRODUCT_IMAGES} images; the first is the cover. JPG, PNG, WebP, AVIF or GIF, up to 5 MB each.
      </p>
    </div>
  );
}

function MoveButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="rounded border border-line px-1.5 py-0.5 transition-colors hover:border-ink hover:text-ink disabled:opacity-30"
    >
      {children}
    </button>
  );
}
