import { cn } from "@/lib/cn";

const STAR =
  "M12 2.5l2.94 5.96 6.56.95-4.75 4.63 1.12 6.54L12 17.5l-5.87 3.08 1.12-6.54L2.5 9.41l6.56-.95L12 2.5z";

/**
 * A 0-5 rating as five stars, partly filled for fractions (4.3 fills 4.3 of
 * them). Screen readers get the number instead of the drawing.
 */
export function Stars({ rating, size = 14, className }: { rating: number; size?: number; className?: string }) {
  const clamped = Math.max(0, Math.min(5, rating));
  return (
    <span
      role="img"
      aria-label={`${clamped.toFixed(clamped % 1 ? 1 : 0)} out of 5 stars`}
      className={cn("relative inline-flex shrink-0", className)}
    >
      <StarRow size={size} className="text-line" />
      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${(clamped / 5) * 100}%` }}>
        <StarRow size={size} className="text-accent" />
      </span>
    </span>
  );
}

function StarRow({ size, className }: { size: number; className: string }) {
  return (
    <span aria-hidden className={cn("flex gap-0.5", className)}>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className="shrink-0">
          <path d={STAR} />
        </svg>
      ))}
    </span>
  );
}

export { STAR as STAR_PATH };
