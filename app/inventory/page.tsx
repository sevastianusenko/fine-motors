import type { Metadata } from "next";
import { Suspense } from "react";
import { sanityFetch, sanityConfigured, isBuildPhase } from "@/sanity/lib/fetch";
import { VEHICLES_QUERY } from "@/sanity/lib/queries";
import { InventoryClient, type Vehicle } from "./InventoryClient";

export const metadata: Metadata = {
  title: "Used Car Inventory — SUVs, Trucks & Sedans",
  description:
    "Browse Fine Motors LLC's current inventory in Newmanstown, PA. SUVs, trucks, sedans and more. Honest prices, no hidden fees, every car personally inspected. Call (717) 644-5444.",
  alternates: { canonical: "/inventory" },
};

const PLACEHOLDER_IMG = "/placeholder-car.svg";

export default async function InventoryPage() {
  let vehicles: Vehicle[] = [];

  if (sanityConfigured) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const raw = await sanityFetch<any[]>(VEHICLES_QUERY);
      if (Array.isArray(raw)) {
        vehicles = raw.map(v => ({
          id:     v._id,
          year:   v.year,
          make:   v.make,
          model:  v.model,
          price:  v.price,
          miles:  v.miles,
          body:   v.body   ?? "SUV",
          img:    v.img    ?? PLACEHOLDER_IMG,
          badge:  v.badge  ?? undefined,
          status: v.status ?? "available",
          kbbValue: v.kbbValue ?? undefined,
          fuel:      v.fuel ?? undefined,
          brandNew:  v.brandNew ?? false,
          createdAt: v._createdAt ?? undefined,
          slug:      v.slug ?? undefined,
        }));
      }
    } catch (err) {
      console.error("[Inventory] Sanity fetch failed:", err);
      // Building: ship an empty list rather than fail the deploy.
      // Serving: rethrow so ISR keeps the last good version instead of caching an empty page.
      if (!isBuildPhase) throw err;
    }
  }

  return (
    <Suspense>
      <InventoryClient vehicles={vehicles} />
    </Suspense>
  );
}
