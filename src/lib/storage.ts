import { z } from "zod";
import { findAdventure, findItem } from "../data/catalog";
import { feelingOptions, weatherOptions } from "./labels";
export const storageKey = "snally.ranger-quest.passport.v3";
const str = z.string();
const id = str.min(1).regex(/^[a-zA-Z0-9-]+$/);
const unique = (a: unknown[]) => new Set(a).size === a.length;
const list = z.array(id).refine(unique);
const claim = z.strictObject({
  item: id,
  type: z.enum(["badge", "patch", "certificate", "stamp"]),
});
const visit = z.strictObject({
  id,
  adventure: id,
  family: str.default(""),
  miles: z.number().nonnegative().optional(),
  minutes: z.int().nonnegative().optional(),
  rating: z.int().min(1).max(5).optional(),
  feelings: z
    .array(z.enum(feelingOptions.map((f) => f.value)))
    .refine(unique)
    .default([]),
  weather: z
    .array(z.enum(weatherOptions.map((f) => f.value)))
    .refine(unique)
    .default([]),
  memory: str.default(""),
  learned: str.default(""),
  discovery: str.default(""),
  question: str.default(""),
  ranger: str.default(""),
  notes: str.default(""),
  missions: list.default([]),
  care: z.boolean().default(false),
  awards: z.array(claim).default([]),
});
export const newVisit = (adventure: string) => visit.parse({ id: crypto.randomUUID(), adventure });
const book = z.strictObject({
  app: z.literal("ranger-quest"),
  schemaVersion: z.literal(3),
  // Preserve names in existing v3 backups. Fresh passports only store the certificate memory.
  profile: z.strictObject({ name: str.trim().min(1).max(40).optional(), memory: str.default("") }),
  visits: z.array(visit),
  previous: z.array(claim),
  saved: list.default([]),
  // Retain earlier distance entries on round trips without creating a preference.
  distances: z.record(id, z.number().nonnegative()).optional(),
});
export type Book = z.infer<typeof book>;
export type Visit = z.infer<typeof visit>;
export type Claim = z.infer<typeof claim>;
export function parseBackup(value: unknown): Book {
  const b = book.parse(value);
  if (!unique(b.visits.map((v) => v.id))) throw Error("Duplicate visit");
  if ([...b.saved, ...Object.keys(b.distances ?? {})].some((id) => !findAdventure(id)))
    throw Error("Unknown adventure");
  const types = new Map<string, string>();
  function validate(claims: Claim[], v?: Visit) {
    if (!unique(claims.map((c) => c.item))) throw Error("Duplicate award");
    for (const c of claims) {
      const item = findItem(c.item);
      const key = c.item;
      if (
        !item ||
        (v && item.adventure !== v.adventure) ||
        (item.type === "choice" ? !["badge", "patch"].includes(c.type) : c.type !== item.type) ||
        (types.has(key) && types.get(key) !== c.type)
      )
        throw Error("Invalid award link");
      types.set(key, c.type);
    }
  }
  validate(b.previous);
  for (const v of b.visits) {
    if (!findAdventure(v.adventure)) throw Error("Unknown visit reference");
    validate(v.awards, v);
  }
  return b;
}
export const emptyBook = () =>
  parseBackup({
    app: "ranger-quest",
    schemaVersion: 3,
    profile: {},
    visits: [],
    previous: [],
  });
export const createExport = (b: Book) => JSON.stringify(parseBackup(b), null, 2);
// A second window may have saved since this one rendered. Never back up a
// stale snapshot or silently substitute an empty book for lost storage.
export function exportLatest(expected: string | null) {
  const latest = loadRecords();
  if (latest.blocked || (expected !== null && latest.raw === null))
    throw Error("Cannot read the saved passport.");
  return { text: createExport(latest.book), changed: latest.raw !== expected };
}
export function loadRecords() {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(storageKey);
    return { raw, book: raw === null ? emptyBook() : parseBackup(JSON.parse(raw)), blocked: false };
  } catch {
    return { raw, book: emptyBook(), blocked: true };
  }
}
export function saveRecords(next: Book, expected: string | null) {
  const checked = parseBackup(next);
  const raw = JSON.stringify(checked);
  if (localStorage.getItem(storageKey) !== expected)
    throw Error(
      "Another window changed the passport. Save a copy of your notes and reopen the app.",
    );
  localStorage.setItem(storageKey, raw);
  return { raw, book: checked, blocked: false };
}
