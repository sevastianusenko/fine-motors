// Web-address helpers for the vehicle schema. Kept free of Studio imports so
// they can be exercised from a plain script against any GROQ client.

export type SlugFetcher = (query: string, params: Record<string, unknown>) => Promise<unknown>;

/** "2019 Subaru Forester" → "2019-subaru-forester" */
export function slugifyVehicle(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

/**
 * Same as slugifyVehicle, but when another vehicle already uses the address
 * the result gets a numeric suffix (-2, -3, …). The document itself, draft or
 * published, is never counted as a conflict, so regenerating keeps its slug.
 */
export async function uniqueVehicleSlug(
  input: string,
  documentId: string | undefined,
  fetch: SlugFetcher,
): Promise<string> {
  const base = slugifyVehicle(input);
  if (!base) return base;

  const id = (documentId ?? "").replace(/^drafts\./, "");
  const taken = (await fetch(
    `*[_type == "vehicle" && !(_id in [$id, "drafts." + $id]) && string::startsWith(slug.current, $base)].slug.current`,
    { id, base },
  )) as string[];

  if (!taken.includes(base)) return base;
  let n = 2;
  while (taken.includes(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}
