import type { Metadata } from "next";
import { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import { sanityFetch, sanityConfigured } from "@/sanity/lib/fetch";
import { VEHICLE_QUERY, MORE_VEHICLES_QUERY, SITEMAP_VEHICLES_QUERY } from "@/sanity/lib/queries";
import { VehicleDetail } from "./VehicleDetail";

// Listings are prerendered and refreshed in the background, so a Sanity hiccup
// never reaches a visitor on a page that has been rendered before.
export const revalidate = 60;

type Params = Promise<{ id: string }>;

export async function generateStaticParams() {
  if (!sanityConfigured) return [];
  try {
    const vehicles = await sanityFetch<{ key: string }[]>(SITEMAP_VEHICLES_QUERY);
    return vehicles.filter(v => v.key).map(v => ({ id: v.key }));
  } catch (err) {
    console.error("[Vehicle] generateStaticParams: Sanity fetch failed, prerendering none:", err);
    return [];
  }
}

// Shared by generateMetadata and the page so each request fetches the car once.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const getVehicle = cache(async (key: string): Promise<any> => {
  if (!sanityConfigured) return null;
  return sanityFetch(VEHICLE_QUERY, { key });
});

const isLive = (v: { status?: string } | null) =>
  !!v && v.status !== "deleted" && v.status !== "draft";

const usd = (n: unknown) =>
  typeof n === "number" ? `$${n.toLocaleString("en-US")}` : null;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id: key } = await params;

  let v;
  try {
    v = await getVehicle(key);
  } catch {
    return {}; // the page surfaces the failure
  }
  if (!isLive(v)) return { title: "Vehicle Not Found" };

  const name  = `${v.year} ${v.make} ${v.model}`.trim();
  const price = usd(v.price);
  const miles = typeof v.miles === "number" ? `${v.miles.toLocaleString("en-US")} miles` : null;
  const sold  = v.status === "sold";
  const path  = `/inventory/${v.slug ?? key}`;

  const title = sold
    ? `${name} (Sold)`
    : `${name} for Sale${price ? ` · ${price}` : ""}`;

  const description = sold
    ? `This ${name} has been sold. Browse similar used cars at Fine Motors LLC in Newmanstown, PA. Personally inspected, 90-day warranty, no hidden fees. Call (717) 644-5444.`
    : `${name}${miles ? ` with ${miles}` : ""}${price ? `, ${price}` : ""}, at Fine Motors LLC in Newmanstown, PA. Personally inspected, 90-day warranty, no hidden fees. Call (717) 644-5444.`;

  const image = typeof v.img === "string" && v.img
    ? [{ url: `${v.img}?w=1200&h=630&fit=crop&auto=format`, width: 1200, height: 630, alt: name }]
    : undefined;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: "website", images: image },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, images: image?.map(i => i.url) },
    robots: sold ? { index: false, follow: true } : undefined,
  };
}

export default async function VehiclePage({ params }: { params: Params }) {
  // The URL segment is the readable slug; older links still carry the document id.
  const { id: key } = await params;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let vehicle: any  = null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let more: any[]   = [];

  if (sanityConfigured) {
    try {
      vehicle = await getVehicle(key);
    } catch (err) {
      console.error("[Vehicle] Sanity fetch failed:", err);
      throw new Error("Vehicle listing could not be loaded"); // → error.tsx with a retry button
    }
    // "More cars" is decoration: never let it take the listing down with it
    try {
      more = await sanityFetch(MORE_VEHICLES_QUERY, { key });
    } catch (err) {
      console.error("[Vehicle] More-vehicles fetch failed:", err);
    }
  }

  if (!isLive(vehicle)) notFound();

  // Old /inventory/<document-id> links (already indexed by Google) → 308 to the readable URL
  if (vehicle.slug && vehicle.slug !== key) permanentRedirect(`/inventory/${vehicle.slug}`);

  return <VehicleDetail vehicle={vehicle} more={more} />;
}
