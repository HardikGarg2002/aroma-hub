"use client";

import { createContext, useContext, useRef } from "react";
import { m, useScroll, useTransform, type MotionValue } from "motion/react";

/**
 * Client islands for the hero's scroll-linked motion. The hero itself is a
 * server component; it wraps its markup in HeroScrollSection and marks the
 * layers that should react to scrolling with HeroScrollLayer.
 */

const ProgressContext = createContext<MotionValue<number> | null>(null);

/** The hero's <section>, tracking how far it has scrolled out of view. */
export function HeroScrollSection({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  return (
    <section ref={ref} className={className}>
      <ProgressContext value={scrollYProgress}>{children}</ProgressContext>
    </section>
  );
}

function useHeroProgress() {
  const progress = useContext(ProgressContext);
  if (!progress) throw new Error("HeroScrollLayer must be rendered inside HeroScrollSection.");
  return progress;
}

/**
 * Fades out as the next section arrives underneath; with `lift`, also drifts
 * down. Its resting state is fully visible, so this is pure enhancement.
 */
export function HeroScrollLayer({
  className,
  lift = false,
  children,
}: {
  className?: string;
  lift?: boolean;
  children: React.ReactNode;
}) {
  const progress = useHeroProgress();
  const y = useTransform(progress, [0, 1], ["0%", "35%"]);
  const opacity = useTransform(progress, [0, 0.7], [1, 0]);

  return (
    <m.div className={className} style={lift ? { y, opacity } : { opacity }}>
      {children}
    </m.div>
  );
}
