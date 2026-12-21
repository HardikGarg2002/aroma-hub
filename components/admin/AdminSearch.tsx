"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";
import { cn } from "@/lib/cn";
import { input } from "./form";

/**
 * Search box for an admin list. The query lives in the URL (?q=) and the page
 * filters on the server, so a search survives a reload and can be shared.
 */
export function AdminSearch({
  path,
  query,
  label,
  placeholder,
  maxLength,
}: {
  path: string;
  /** The query the page is currently showing. */
  query: string;
  label: string;
  placeholder: string;
  maxLength: number;
}) {
  const router = useRouter();
  const [value, setValue] = useState(query);
  const [requested, setRequested] = useState(query);
  const [shown, setShown] = useState(query);
  const [pending, startTransition] = useTransition();

  // The URL changed some other way (e.g. the sidebar link): follow it. Results
  // for our own requests are left alone, so they never overwrite newer typing.
  if (query !== shown) {
    setShown(query);
    if (query !== requested) {
      setRequested(query);
      setValue(query);
    }
  }

  const search = useCallback(
    (q: string) => {
      setRequested(q);
      startTransition(() => {
        router.replace(q ? `${path}?q=${encodeURIComponent(q)}` : path, { scroll: false });
      });
    },
    [path, router],
  );

  // Search as you type, once typing pauses.
  const q = value.trim();
  useEffect(() => {
    if (q === requested) return;
    const timer = setTimeout(() => search(q), 250);
    return () => clearTimeout(timer);
  }, [q, requested, search]);

  return (
    <form
      role="search"
      action={path}
      onSubmit={(e) => {
        e.preventDefault();
        if (q !== requested) search(q);
      }}
      className="mt-6 max-w-md"
    >
      <input
        type="search"
        name="q"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-label={label}
        aria-busy={pending}
        placeholder={placeholder}
        maxLength={maxLength}
        autoComplete="off"
        className={cn(input(), "bg-paper")}
      />
    </form>
  );
}
