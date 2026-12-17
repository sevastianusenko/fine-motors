import type { MetadataRoute } from "next";
import { sanityFetch, sanityConfigured } from "@/sanity/lib/fetch";
import { SITEMAP_VEHICLES_QUERY } from "@/sanity/lib/queries";
import { SITE_URL } from "./site";

// Regenerate at most hourly so new listings show up without a redeploy.
export const revalidate = 3600;

type SitemapVehicle = { key: string; status?: string; _updatedAt?: string };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const pages: MetadataRoute.Sitemap = [
    { url: SITE_URL,                lastModified: now, changeFrequency: "weekly",  priority: 1.0 },
    { url: `${SITE_URL}/inventory`, lastModified: now, changeFrequency: "daily",   priority: 0.9 },
    { url: `${SITE_URL}/contact`,   lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/why-us`,    lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/privacy`,   lastModified: now, changeFrequency: "yearly",  priority: 0.3 },
    { url: `${SITE_URL}/terms`,     lastModified: now, changeFrequency: "yearly",  priority: 0.3 },
  ];

  if (!sanityConfigured) return pages;

  try {
    const vehicles = await sanityFetch<SitemapVehicle[]>(SITEMAP_VEHICLES_QUERY, {}, 3600);
    const listings: MetadataRoute.Sitemap = vehicles
      .filter(v => v.key)
      .map(v => ({
        url: `${SITE_URL}/inventory/${v.key}`,
        lastModified: v._updatedAt ? new Date(v._updatedAt) : now,
        changeFrequency: "weekly",
        priority: v.status === "sold" ? 0.4 : 0.8,
      }));
    return [...pages, ...listings];
  } catch (err) {
    console.error("[Sitemap] Sanity fetch failed, listing static pages only:", err);
    return pages;
  }
}
