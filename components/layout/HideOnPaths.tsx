"use client";

import { usePathname } from "next/navigation";

/**
 * Renders its children everywhere except under the given path prefixes.
 * Keeps the route check on the client while the children themselves stay
 * server-rendered.
 */
export function HideOnPaths({ prefixes, children }: { prefixes: readonly string[]; children: React.ReactNode }) {
  const pathname = usePathname();
  return prefixes.some((prefix) => pathname.startsWith(prefix)) ? null : children;
}
