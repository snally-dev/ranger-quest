import { z } from "zod";
import input from "./guide.json";
export const goals = { badges: 12, adventures: 12 };
export const tags = ["History", "Nature", "Hiking", "Indoor", "Ranger-led"] as const;
const id = z.string().regex(/^[a-z][a-z0-9-]*$/);
const words = z.string().trim().min(1);
const link = z.url({ protocol: /^https$/ });
const source = { source: link, checked: z.iso.date() };
const status = z.enum(["confirmed", "unknown", "unavailable", "pending"]);
const schema = z.object({
  version: z.literal(3),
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
        historySource: link,
        facts: z
          .array(z.object({ text: words, ...source }))
          .min(5)
          .max(8),
        hiddenDetail: words,
        discover: z.array(words).min(3).max(5),
        rideQuestion: words,
        littleExplorer: words,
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
  supplementalPrograms: z
    .array(
      z.object({
        id,
        name: words,
        classification: words,
        availability: status,
        details: words,
        source: link,
        checked: z.iso.date(),
      }),
    )
    .default([]),
  collectibles: z.array(
    z.object({
      id,
      adventure: id,
      type: z.enum(["badge", "patch", "choice", "stamp", "certificate"]),
      status,
      name: words,
      program: id.optional(),
      source: link.optional(),
      checked: z.iso.date().optional(),
      details: words.optional(),
    }),
  ),
});
export function parseGuide(raw: unknown) {
  const g = schema.parse(raw);
  const seen = new Set<string>();
  for (const item of [
    ...g.parks,
    ...g.adventures,
    ...g.collectibles,
    ...g.programs,
    ...g.supplementalPrograms,
  ]) {
    if (seen.has(item.id)) throw Error("Duplicate ID " + item.id);
    seen.add(item.id);
    if ("adventure" in item && item.adventure && !g.adventures.some((a) => a.id === item.adventure))
      throw Error("Missing adventure for " + item.id);
  }
  const isNps = (url: string) => {
    const host = new URL(url).hostname;
    return host === "nps.gov" || host.endsWith(".nps.gov");
  };
  const isOfficialSource = (url: string) =>
    isNps(url) || new URL(url).hostname === "appalachiantrail.org";
  for (const p of [...g.programs, ...g.supplementalPrograms]) {
    if (p.availability === "confirmed" && !isNps(p.source))
      throw Error("Missing NPS program source for " + p.id);
  }
  for (const a of g.adventures) {
    if (!!a.sketch !== !!a.sketchTitle) throw Error("Incomplete sketch for " + a.id);
    if (new Set(a.facts.map((f) => f.text.toLowerCase())).size !== a.facts.length)
      throw Error("Duplicate fact for " + a.id);
    if (
      !isNps(a.historySource) ||
      a.facts.some((fact) => !isOfficialSource(fact.source)) ||
      !g.programs.some(
        (p) => p.adventure === a.id && p.availability === "confirmed" && isNps(p.source),
      )
    )
      throw Error("Missing NPS program, fact or history source for " + a.id);
    if (!g.parks.some((p) => p.id === a.park) || !Object.keys(a.missions).length)
      throw Error("Incomplete adventure " + a.id);
  }
  for (const c of g.collectibles) {
    if (!!c.source !== !!c.checked) throw Error("Incomplete source " + c.id);
    if (
      c.type === "stamp" &&
      c.status === "confirmed" &&
      (!c.details || !c.source || !isOfficialSource(c.source))
    )
      throw Error("Missing stamp location or official source for " + c.id);
    if (c.type === "stamp" && !c.program && (c.status === "unknown" || c.source)) continue;
    const p = g.programs.find((p) => p.id === c.program && p.adventure === c.adventure);
    if (!p || (c.status === "confirmed" && p.availability !== "confirmed"))
      throw Error("Unsupported collectible " + c.id);
  }
  return g;
}
export const guide = parseGuide(input);
const toAdventure = (a: (typeof guide.adventures)[number]) => {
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
};
export const adventures = guide.adventures.map((a) => toAdventure(a));

export const parkCount = new Set(adventures.map((a) => a.park)).size;
export type AdventureDefinition = (typeof adventures)[number];
export type Item = (typeof guide.collectibles)[number];
export const findAdventure = (id: string) => adventures.find((a) => a.id === id);
export const findItem = (id: string) => guide.collectibles.find((c) => c.id === id);
export const assetUrl = (path: string) => import.meta.env.BASE_URL + path;
export const badgeUrl = (id: string, locked = false) =>
  assetUrl("badges/" + id + (locked ? "-locked" : "") + ".webp");
export const poster = (id: string) => assetUrl("art/" + id + ".webp");
