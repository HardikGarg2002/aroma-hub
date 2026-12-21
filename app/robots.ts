import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Admin is behind a login, and checkout is per-visitor; neither belongs in search.
      disallow: ["/admin", "/checkout"],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
