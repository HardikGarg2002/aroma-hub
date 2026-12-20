import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Aromahub Admin" },
  robots: { index: false, follow: false },
};

/**
 * The admin checks the session cookie and reads live (uncached) data on every
 * request, so its routes are allowed to block instead of streaming from a
 * prerendered shell.
 */
export const instant = false;

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return <div className="flex min-h-dvh flex-1 flex-col bg-bone font-sans">{children}</div>;
}
