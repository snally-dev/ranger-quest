import { z } from "zod";
import { findAdventure, findItem } from "../data/catalog";
import { feelingOptions, weatherOptions } from "./labels";
export const storageKey = "snally.ranger-quest.passport";
const str = z.string();
const id = str.min(1).regex(/^[a-zA-Z0-9-]+$/);
const unique = (a: unknown[]) => new Set(a).size === a.length;
const list = z.array(id).refine(unique);
const claim = z.strictObject({
  child: id,
  item: id,
  type: z.enum(["badge", "patch", "certificate", "stamp"]),
});
const visit = z.strictObject({
  id,
  adventure: id,
  children: list.refine((x) => x.length > 0),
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
export const newVisit = (adventure: string, child: string) =>
  visit.parse({ id: crypto.randomUUID(), adventure, children: [child] });
const book = z.strictObject({
  app: z.literal("ranger-quest"),
  schemaVersion: z.literal(2),
  profiles: z
    .array(z.strictObject({ id, name: str.trim().min(1).max(40), memory: str.default("") }))
    .min(1),
  active: id,
  visits: z.array(visit),
  previous: z.array(claim),
  saved: list.default([]),
  distances: z.record(id, z.number().nonnegative()).default({}),
});
export type Book = z.infer<typeof book>;
export type Visit = z.infer<typeof visit>;
export type Claim = z.infer<typeof claim>;
export const claimKey = (a: Claim) => a.child + ":" + a.item;
export function parseBackup(value: unknown): Book {
  if (
    value &&
    typeof value === "object" &&
    "schemaVersion" in value &&
    value.schemaVersion === 1 &&
    "visits" in value &&
    Array.isArray(value.visits)
  ) {
    value = {
      ...value,
      schemaVersion: 2,
      visits: value.visits.map(({ feeling, feelings, ...v }) => ({
        ...v,
        feelings: feelings ?? (feeling ? [feeling] : []),
      })),
    };
  }
  const b = book.parse(value);
  const children = b.profiles.map((p) => p.id);
  if (!unique(children) || !unique(b.visits.map((v) => v.id)) || !children.includes(b.active))
    throw Error("Invalid profiles or duplicate visits");
  const types = new Map<string, string>();
  function validate(claims: Claim[], v?: Visit) {
    if (!unique(claims.map(claimKey))) throw Error("Duplicate award");
    for (const c of claims) {
      const item = findItem(c.item);
      const key = claimKey(c);
      if (
        !item ||
        !(v?.children ?? children).includes(c.child) ||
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
    if (!findAdventure(v.adventure) || !v.children.every((c) => children.includes(c)))
      throw Error("Unknown visit reference");
    validate(v.awards, v);
  }
  return b;
}
export const emptyBook = () =>
  parseBackup({
    app: "ranger-quest",
    schemaVersion: 2,
    profiles: [
      { id: "one", name: "Ranger 1" },
      { id: "two", name: "Ranger 2" },
    ],
    active: "one",
    visits: [],
    previous: [],
  });
export const createExport = (b: Book) => JSON.stringify(parseBackup(b), null, 2);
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
