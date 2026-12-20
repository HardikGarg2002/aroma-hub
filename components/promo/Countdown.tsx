"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

const UNITS = [
  ["Days", 86_400_000],
  ["Hrs", 3_600_000],
  ["Min", 60_000],
  ["Sec", 1000],
] as const;

/**
 * Live countdown to `endsAt`. Renders nothing until mounted (server and
 * client clocks differ, so a server-rendered value would mismatch), and
 * nothing once the time has passed.
 */
export function Countdown({ endsAt, className }: { endsAt: string; className?: string }) {
  const end = Date.parse(endsAt);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (now === null || Number.isNaN(end) || end <= now) return null;

  const left = end - now;
  // Each unit is what remains after the larger units are taken out.
  const parts = UNITS.map(([label, ms], i) => ({
    label,
    value: Math.floor((i === 0 ? left : left % UNITS[i - 1][1]) / ms),
  }));

  return (
    <div role="timer" aria-label="Offer ends in" className={cn("flex items-stretch", className)}>
      {parts.map(({ label, value }, i) => (
        <div key={label} className={cn("min-w-14 px-4 text-center first:pl-0", i > 0 && "border-l border-ink/10")}>
          <span className="block font-display text-[2.25rem] font-light leading-none tabular-nums md:text-[2.6rem]">
            {String(value).padStart(2, "0")}
          </span>
          <span className="mt-2 block text-[9px] uppercase tracking-[0.22em] text-muted">{label}</span>
        </div>
      ))}
    </div>
  );
}
