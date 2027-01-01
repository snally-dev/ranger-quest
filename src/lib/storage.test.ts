import { beforeEach, it, expect } from "vite-plus/test";
import { adventures, goals } from "../data/catalog";
import { progress } from "./progress";
import {
  parseBackup,
  emptyBook,
  newVisit,
  saveRecords,
  loadRecords,
  storageKey,
  createExport,
  exportLatest,
  type Claim,
} from "./storage";
const badge: Claim = { item: "catoctin-jr-badge", type: "badge" };
const angler: Claim = { ...badge, item: "angler-badge" };
beforeEach(() => localStorage.clear());
it("exports the newest saved passport even from a stale window without allowing stale writes", () => {
  const first = saveRecords(emptyBook(), null);
  const latest = { ...first.book, visits: [newVisit("adv-catoctin")] };
  const saved = saveRecords(latest, first.raw);
  for (const stale of [null, first.raw]) {
    const result = exportLatest(stale);
    expect(result.changed).toBe(true);
    expect(parseBackup(JSON.parse(result.text))).toEqual(latest);
    expect(() => saveRecords(first.book, stale)).toThrow(/Another window/);
  }
  expect(exportLatest(saved.raw).changed).toBe(false);
  expect(localStorage.getItem(storageKey)).toBe(saved.raw);
});
it("does not download an empty replacement if saved records disappear or become unreadable", () => {
  const { raw } = saveRecords(emptyBook(), null);
  localStorage.removeItem(storageKey);
  expect(() => exportLatest(raw)).toThrow();
  localStorage.setItem(storageKey, "broken");
  expect(() => exportLatest(raw)).toThrow();
  expect(localStorage.getItem(storageKey)).toBe("broken");
});
it("counts multiple awards on one outing", () => {
  const b = emptyBook();
  const v = newVisit("adv-catoctin");
  v.awards = [badge, angler];
  b.visits = [v];
  expect(progress(parseBackup(b)).badges).toBe(2);
});
it("counts repeats, never counts earlier or duplicate awards or stamps as new badges", () => {
  const b = emptyBook();
  b.previous = [badge];
  for (let i = 0; i < 16; i++) {
    const v = newVisit("adv-catoctin");
    v.awards = [badge, angler, { ...badge, item: "cato-stamp", type: "stamp" }];
    b.visits.push(v);
  }
  const s = progress(parseBackup(b));
  expect(s.badges).toBe(1);
  expect(s.visits).toHaveLength(16);
  expect(s.parks.size).toBe(1);
  expect(s.complete).toBe(false);
  expect(s.achievements.find((a) => a.id === "dozen")?.earned).toBe(true);
});
it("visits and discovery missions do not issue official awards", () => {
  const b = emptyBook();
  b.visits = [
    {
      ...newVisit("adv-catoctin"),
      missions: ["look"],
      discovery: "Pines",
      miles: 2,
      care: true,
      ranger: "Trees",
    },
  ];
  const s = progress(b);
  expect(s.awards.size).toBe(0);
  expect(s.achievements.filter((a) => a.earned).map((a) => a.id)).toEqual([
    "first",
    "nature",
    "trail",
    "ranger",
    "care",
  ]);
});
it("opens a certificate at both thresholds and retains progress above them", () => {
  const b = emptyBook();
  for (const a of adventures) {
    const v = newVisit(a.id);
    for (const c of a.items)
      if (c.status === "confirmed" && c.type !== "choice")
        v.awards.push({ item: c.id, type: c.type });
    b.visits.push(v);
  }
  expect(progress({ ...b, visits: b.visits.slice(0, goals.adventures - 1) }).complete).toBe(false);
  const s = progress(parseBackup(b));
  expect(s.complete).toBe(true);
  expect(s.badges).toBeGreaterThan(goals.badges);
  expect(s.achievements.every((a) => !["history", "discovery"].includes(a.id) || a.earned)).toBe(
    true,
  );
});
it("counts a patch but excludes the accompanying certificate", () => {
  const b = emptyBook();
  const v = newVisit("adv-gettysburg");
  v.awards = [
    { ...badge, type: "patch", item: "gettysburg-patch" },
    { ...badge, type: "certificate", item: "gettysburg-certificate" },
  ];
  b.visits = [v];
  expect(progress(parseBackup(b)).badges).toBe(1);
});
it("keeps unverified physical awards in the book and counts the documented National Mall badge", () => {
  const b = emptyBook();
  for (const [adventure, item] of [
    ["adv-harpers-ferry", "harpers-jr-badge"],
    ["adv-rock-creek", "rockcreek-adv-badge"],
    ["adv-eisenhower", "eise-jr-badge"],
  ]) {
    const v = newVisit(adventure);
    v.awards = [{ item, type: "badge" }];
    b.visits.push(v);
  }
  const stats = progress(parseBackup(b));
  expect(stats.awards.size).toBe(3);
  expect(stats.badges).toBe(0);
  const mall = newVisit("adv-nama");
  mall.awards = [{ item: "nama-jr-badge", type: "badge" }];
  b.visits.push(mall);
  const updated = progress(parseBackup(b));
  expect(updated.awards.size).toBe(4);
  expect(updated.badges).toBe(1);
});
it("preserves feelings, older missions and private fields across save and restore", () => {
  const b = emptyBook();
  const v = newVisit("adv-catoctin");
  v.feelings = ["happy", "tired", "disliked"];
  v.notes = "local only";
  v.missions = ["retired"];
  b.visits = [v];
  b.previous = [badge];
  const other = "snally.christmas-hikes.2026";
  localStorage.setItem(other, "untouched");
  saveRecords(b, null);
  expect(loadRecords().book).toEqual(b);
  expect(parseBackup(JSON.parse(createExport(b)))).toEqual(b);
  expect(localStorage.getItem(other)).toBe("untouched");
});
it("starts without a name and preserves existing v3 names and certificate memories", () => {
  expect(emptyBook().profile).not.toHaveProperty("name");
  const b = emptyBook();
  b.profile = { name: "Explorer", memory: "A hawk" };
  b.distances = { "adv-catoctin": 12.5 };
  expect(parseBackup(JSON.parse(createExport(b)))).toEqual(b);
});
it("rejects incompatible formats, duplicate visits, broken award links and wrong types", () => {
  const b = emptyBook(),
    v = newVisit("adv-antietam");
  for (const changes of [
    { schemaVersion: 2 },
    { app: "other" },
    { profile: { name: "  " } },
    { visits: [v, v] },
    { visits: [{ ...v, awards: [badge] }] },
    { previous: [badge, badge] },
    { previous: [{ ...badge, type: "stamp" }] },
    { saved: ["unknown"] },
    { visits: [{ ...v, feelings: ["bad"] }] },
  ])
    expect(() => parseBackup({ ...b, ...changes })).toThrow();
});
it("protects damaged data and refuses stale saves", () => {
  localStorage.setItem(storageKey, "?");
  expect(loadRecords().blocked).toBe(true);
  expect(() => saveRecords(emptyBook(), null)).toThrow();
  expect(localStorage.getItem(storageKey)).toBe("?");
});

it("deduplicates official awards across repeated visits without losing distinct awards", () => {
  const b = emptyBook();
  const first = newVisit("adv-oxhi");
  first.awards = [
    { item: "oxhi-jr-badge", type: "badge" },
    { item: "oxhi-jr-patch", type: "patch" },
    { item: "oxhi-jr-certificate", type: "certificate" },
  ];
  const repeat = newVisit("adv-oxhi");
  repeat.awards = [{ item: "oxhi-jr-badge", type: "badge" }];
  b.visits = [first, repeat];
  const stats = progress(parseBackup(b));
  expect(stats.visits).toHaveLength(2);
  expect(stats.awards.size).toBe(3);
  expect(stats.badges).toBe(2);
});
