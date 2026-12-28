import { z } from "zod";
import input from "./guide.json";
export const goals = { badges: 12, adventures: 12 };
export const tags = [
  "History",
  "Nature",
  "Hiking",
  "Indoor",
  "Ranger-led",
  "Younger kids",
] as const;
const id = z.string().regex(/^[a-z][a-z0-9-]*$/);
const words = z.string().trim().min(1);
const link = z.url({ protocol: /^https$/ });
const source = { source: link, checked: z.iso.date() };
const status = z.enum(["confirmed", "unknown", "unavailable", "pending"]);
const schema = z.object({
  version: z.literal(2),
  parks: z
    .array(
      z.object({
        id,
        name: words,
        location: words,
        guide: link,
        map: link,
        directions: link,
        checked: z.iso.date(),
      }),
    )
    .min(1),
  adventures: z
    .array(
      z.object({
        id,
        park: id,
        title: words,
        art: id,
        kind: z.enum(["Flagship", "Bonus"]),
        tags: z.array(z.enum(tags)),
        story: words,
        explore: words,
        missions: z.record(id, words),
        sketch: id.optional(),
        sketchTitle: words.optional(),
      }),
    )
    .min(1),
  programs: z.array(
    z.object({
      id,
      adventure: id,
      name: words,
      availability: status,
      details: words,
      more: link.optional(),
      ...source,
    }),
  ),
  collectibles: z.array(
    z.object({
      id,
      adventure: id,
      type: z.enum(["badge", "patch", "choice", "stamp", "certificate"]),
      status,
      name: words,
      program: id.optional(),
      countsTowardGoal: z.boolean().optional(),
      source: link.optional(),
      checked: z.iso.date().optional(),
    }),
  ),
  events: z.array(
    z.object({
      id,
      name: words,
      adventure: id.nullable(),
      status: z.enum(["confirmed", "recurring", "pending", "cancelled"]),
      registration: words,
      window: z.tuple([z.iso.date(), z.iso.date()]).optional(),
      details: words,
      ...source,
    }),
  ),
});
export function parseGuide(raw: unknown) {
  // v1 used “optional” for bonus adventures
  if (
    raw &&
    typeof raw === "object" &&
    "version" in raw &&
    raw.version === 1 &&
    "adventures" in raw &&
    Array.isArray(raw.adventures)
  ) {
    raw = {
      ...raw,
      version: 2,
      adventures: raw.adventures.map(({ optional, ...a }) => ({
        ...a,
        kind: optional ? "Bonus" : "Flagship",
      })),
    };
  }
  const g = schema.parse(raw);
  const seen = new Set<string>();
  for (const item of [...g.parks, ...g.adventures, ...g.collectibles, ...g.programs, ...g.events]) {
    if (seen.has(item.id)) throw Error("Duplicate ID " + item.id);
    seen.add(item.id);
    if ("adventure" in item && item.adventure && !g.adventures.some((a) => a.id === item.adventure))
      throw Error("Missing adventure for " + item.id);
  }
  for (const a of g.adventures) {
    if (
      !g.parks.some((p) => p.id === a.park) ||
      !Object.keys(a.missions).length ||
      !g.programs.some((p) => p.adventure === a.id)
    )
      throw Error("Incomplete adventure " + a.id);
  }
  for (const c of g.collectibles) {
    if (!!c.source !== !!c.checked) throw Error("Incomplete source " + c.id);
    if (c.type === "stamp" && !c.program && (c.status === "unknown" || c.source)) continue;
    const p = g.programs.find((p) => p.id === c.program && p.adventure === c.adventure);
    if (!p || (c.status === "confirmed" && p.availability !== "confirmed"))
      throw Error("Unsupported collectible " + c.id);
  }
  for (const e of g.events)
    if ((e.status === "confirmed") !== !!e.window || (e.window && e.window[1] < e.window[0]))
      throw Error("Invalid event window " + e.id);
  return g;
}
export const guide = parseGuide(input);
export const adventures = guide.adventures.map((a) => {
  const park = guide.parks.find((p) => p.id === a.park)!;
  return {
    ...a,
    name: park.name,
    place: park,
    programs: guide.programs.filter((p) => p.adventure === a.id),
    items: guide.collectibles.filter((c) => c.adventure === a.id),
    trailMap: a.sketch
      ? {
          image: "maps/" + a.sketch + "-map.svg",
          fallbackImage: "maps/" + a.sketch + "-map.webp",
          alt: a.sketchTitle + " · schematic only",
          note: a.sketchTitle,
        }
      : null,
  };
});
export type AdventureDefinition = (typeof adventures)[number];
export type Item = (typeof guide.collectibles)[number];
export const findAdventure = (id: string) => adventures.find((a) => a.id === id);
export const findItem = (id: string) => guide.collectibles.find((c) => c.id === id);
export const assetUrl = (path: string) => import.meta.env.BASE_URL + path;
export const badgeUrl = (id: string, locked = false) =>
  assetUrl("badges/" + id + (locked ? "-locked" : "") + ".webp");
export const poster = (id: string) => assetUrl("art/" + id + ".webp");
