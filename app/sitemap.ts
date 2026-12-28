import type { MetadataRoute } from "next";
import { SITE } from "@/lib/constants";
import { upcomingEvents } from "@/lib/events";

export const revalidate = 3600;

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    {
      url: SITE.canonical,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE.canonical}/events`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...upcomingEvents().map((event) => ({
      url: `${SITE.canonical}/events/${event.slug}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    {
      url: `${SITE.canonical}/ecosystem`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];
}
