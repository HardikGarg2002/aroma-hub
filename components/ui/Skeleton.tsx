import { cn } from "@/lib/cn";

/**
 * A placeholder block. Size and shape come from `className`. Decorative only:
 * the surrounding LoadingRegion announces the loading state once, so screen
 * readers don't hear a list of empty boxes.
 */
export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden className={cn("skeleton block", className)} />;
}

/**
 * Root of every loading.tsx. Announces itself as a status, and fades in after a
 * short delay (see `.loading-region` in globals.css) so a fast navigation shows
 * the old page straight to the new one instead of a skeleton flash.
 */
export function LoadingRegion({
  label = "Loading",
  className,
  children,
}: {
  /** What is loading, read out by screen readers, e.g. "Loading products". */
  label?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div role="status" aria-busy className={cn("loading-region", className)}>
      <span className="sr-only">{label}…</span>
      {children}
    </div>
  );
}

/** Stand-in for SectionHeading: eyebrow, display title, optional intro, rule. */
export function SectionHeadingSkeleton({ intro = true, className }: { intro?: boolean; className?: string }) {
  return (
    <div className={cn("w-full", className)}>
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="w-full max-w-2xl">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-4 h-[clamp(2.1rem,5.2vw,4.1rem)] w-4/5 max-w-lg" />
        </div>
        {intro && (
          <div className="w-full max-w-sm space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        )}
      </div>
      <div className="mt-10 h-px bg-line" />
    </div>
  );
}
