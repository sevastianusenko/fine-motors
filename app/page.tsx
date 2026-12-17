import type { Metadata } from "next";
import { sanityFetch, sanityConfigured, isBuildPhase } from "@/sanity/lib/fetch";
import { FEATURED_QUERY, HERO_TILES_QUERY, MAKES_QUERY } from "@/sanity/lib/queries";
import { HomeClient, type FeaturedVehicle } from "./HomeClient";
import { FALLBACK_HERO_TILES, MIN_REAL_TILES, type HeroTile } from "./hero-tiles";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

type HeroTileDoc = { year?: number; make?: string; model?: string; img?: string; img2?: string };

export default async function HomePage() {
  let featured: FeaturedVehicle[] = [];
  let heroTiles: HeroTile[] = FALLBACK_HERO_TILES;
  let makes: string[] = [];

  if (sanityConfigured) {
    try {
      const [tiles, raw, rawMakes] = await Promise.all([
        sanityFetch<HeroTileDoc[]>(HERO_TILES_QUERY, {}, 300),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        sanityFetch<any[]>(FEATURED_QUERY),
        sanityFetch<string[]>(MAKES_QUERY),
      ]);

      // Hero collage: main photo of every car, then second angles — so a short
      // inventory still fills the wall before we pad it with stock photos.
      if (Array.isArray(tiles)) {
        const label = (v: HeroTileDoc) => [v.year, v.make, v.model].filter(Boolean).join(" ") || undefined;
        const mains  = tiles.filter(v => v.img).map(v => ({ src: v.img as string, label: label(v) }));
        const angles = tiles.filter(v => v.img2).map(v => ({ src: v.img2 as string, label: label(v) }));
        const real   = [...mains, ...angles];
        if (real.length > 0) {
          heroTiles = real.length >= MIN_REAL_TILES ? real : [...real, ...FALLBACK_HERO_TILES];
        }
      }

      if (Array.isArray(raw)) {
        featured = raw.map(v => ({
          _id:   v._id,
          year:  v.year,
          make:  v.make,
          model: v.model,
          price: v.price,
          miles: v.miles,
          badge: v.badge,
          img:   v.img ?? undefined,
          kbbValue: v.kbbValue ?? undefined,
          fuel:     v.fuel ?? undefined,
          brandNew: v.brandNew ?? false,
          slug:     v.slug ?? undefined,
        }));
      }

      if (Array.isArray(rawMakes)) {
        makes = rawMakes.filter((m): m is string => typeof m === "string" && m.length > 0).sort();
      }
    } catch (err) {
      console.error("[Home] Sanity fetch failed:", err);
      // Building: ship the page with empty sections rather than fail the deploy.
      // Serving: rethrow so ISR keeps the last good version instead of caching an empty page.
      if (!isBuildPhase) throw err;
    }
  }

  return <HomeClient featuredVehicles={featured} heroTiles={heroTiles} makes={makes} />;
}
