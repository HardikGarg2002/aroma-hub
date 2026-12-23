"use client";

import { useState, useTransition } from "react";
import { moderateReview } from "@/lib/admin/review-actions";
import type { ReviewStatus } from "@/types/admin";
import { cn } from "@/lib/cn";

const BUTTON = "rounded-md border px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-wait disabled:opacity-60";

/** Approve / reject buttons for one review. The page re-renders with the new status once saved. */
export function ReviewModeration({ id, status, label }: { id: string; status: ReviewStatus; label: string }) {
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  const set = (next: ReviewStatus) => {
    setFailed(false);
    startTransition(async () => {
      try {
        await moderateReview(id, next);
      } catch {
        setFailed(true);
      }
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status !== "approved" && (
        <button
          type="button"
          onClick={() => set("approved")}
          disabled={pending}
          aria-label={`Approve ${label}`}
          className={cn(BUTTON, "border-ink bg-ink text-bone hover:opacity-90")}
        >
          {status === "rejected" ? "Approve instead" : "Approve"}
        </button>
      )}
      {status !== "rejected" && (
        <button
          type="button"
          onClick={() => set("rejected")}
          disabled={pending}
          aria-label={`${status === "approved" ? "Unpublish" : "Reject"} ${label}`}
          className={cn(BUTTON, "border-line text-ink-soft hover:border-ink")}
        >
          {status === "approved" ? "Unpublish" : "Reject"}
        </button>
      )}
      {failed && (
        <span role="alert" className="text-xs text-red-700">
          Failed — retry
        </span>
      )}
    </div>
  );
}
