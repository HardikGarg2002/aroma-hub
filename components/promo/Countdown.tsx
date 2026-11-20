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
    <div role="timer" aria-label="Offer ends in" className={cn("flex gap-3", className)}>
      {parts.map(({ label, value }) => (
        <div key={label} className="min-w-12 text-center">
          <span className="block font-display text-3xl leading-none tabular-nums md:text-4xl">
            {String(value).padStart(2, "0")}
          </span>
          <span className="mt-1 block text-[10px] uppercase tracking-[0.18em] opacity-70">{label}</span>
        </div>
      ))}
    </div>
  );
}
