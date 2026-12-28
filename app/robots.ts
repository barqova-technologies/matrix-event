import type { MetadataRoute } from "next";
import { SITE } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/gate", "/api/", "/events/*/ticket/"],
    },
    sitemap: `${SITE.canonical}/sitemap.xml`,
    host: SITE.canonical,
  };
}
