import { client } from "./client";

type QueryParams = Record<string, unknown>;

export const sanityConfigured = Boolean(process.env.NEXT_PUBLIC_SANITY_PROJECT_ID);

// True while `next build` prerenders pages. At build time a Sanity outage must
// not fail the deploy, so pages fall back to empty data there; at runtime they
// throw instead, which makes ISR keep serving the last good copy of the page.
export const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";

const RETRY_DELAYS_MS = [250, 750];

/**
 * client.fetch with two quick retries. The Sanity CDN occasionally refuses or
 * drops connections from Vercel (ETIMEDOUT / ECONNRESET); a second attempt a
 * moment later almost always succeeds.
 */
export async function sanityFetch<T>(query: string, params: QueryParams = {}, revalidate = 60): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
    try {
      return await client.fetch<T>(query, params, { next: { revalidate } });
    } catch (err) {
      lastError = err;
      if (attempt < RETRY_DELAYS_MS.length) {
        await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS_MS[attempt]));
      }
    }
  }
  throw lastError;
}
