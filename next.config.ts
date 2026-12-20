import type { NextConfig } from "next";

/**
 * Admin uploads land in Supabase Storage's public bucket; allowlist that host
 * so next/image can optimize them like the Unsplash placeholders.
 */
const supabaseHost = (() => {
  try {
    return process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : null;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  // Enables `use cache` (see lib/catalog.ts). Data is dynamic unless cached.
  cacheComponents: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      ...(supabaseHost
        ? [{ protocol: "https" as const, hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }]
        : []),
    ],
    // Required from Next 16 onwards — any `quality` outside this list is
    // coerced to the nearest allowed value.
    qualities: [60, 75, 90],
  },
  experimental: {
    serverActions: {
      // Admin image uploads (5 MB max, see lib/admin/upload-config.ts) plus
      // multipart overhead.
      bodySizeLimit: "6mb",
    },
  },
};

export default nextConfig;
