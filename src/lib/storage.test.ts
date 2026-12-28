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
  type Claim,
} from "./storage";
const badge: Claim = { child: "one", item: "catoctin-jr-badge", type: "badge" };
const angler: Claim = { ...badge, item: "angler-badge" };
beforeEach(() => localStorage.clear());
it("shares a visit but keeps ownership separate and counts multiple awards", () => {
  const b = emptyBook();
  const v = newVisit("adv-catoctin", "one");
  v.children.push("two");
  v.awards = [badge, angler, { ...badge, child: "two" }];
  b.visits = [v];
  const next = parseBackup(b);
  expect(next.visits).toHaveLength(1);
  expect(progress(next).badges).toBe(2);
  expect(progress(next, "two").badges).toBe(1);
  expect(progress(next, "two").visits).toHaveLength(1);
});
it("counts repeats, never counts earlier or duplicate awards or stamps as new badges", () => {
  const b = emptyBook();
  b.previous = [badge];
  for (let i = 0; i < 16; i++) {
    const v = newVisit("adv-catoctin", "one");
    v.awards = [badge, angler, { ...badge, item: "cato-stamp", type: "stamp" }];
    b.visits.push(v);
  }
  const s = progress(parseBackup(b));
  expect(s.badges).toBe(1);
  expect(s.visits).toHaveLength(16);
  expect(s.parks.size).toBe(1);
  expect(s.complete).toBe(false);
  expect(s.achievements.find((a) => a.id === "dozen")?.earned).toBe(true);
  expect(progress(b, "two").visits).toHaveLength(0);
});
it("visits and discovery missions do not issue official awards", () => {
  const b = emptyBook();
  b.visits = [
    {
      ...newVisit("adv-catoctin", "one"),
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
    const v = newVisit(a.id, "one");
    for (const c of a.items)
      if (c.status === "confirmed" && c.type !== "choice")
        v.awards.push({ item: c.id, child: "one", type: c.type });
    b.visits.push(v);
  }
  expect(progress({ ...b, visits: b.visits.slice(0, goals.adventures - 1) }).complete).toBe(false);
  const s = progress(parseBackup(b));
  expect(s.complete).toBe(true);
  expect(s.badges).toBeGreaterThan(goals.badges);
  expect(s.achievements.every((a) => !["history", "discovery"].includes(a.id) || a.earned)).toBe(
    true,
  );
  expect(progress(b, "two").complete).toBe(false);
});
it("counts a patch but excludes the accompanying certificate", () => {
  const b = emptyBook();
  const v = newVisit("adv-gettysburg", "one");
  v.awards = [
    { ...badge, type: "patch", item: "gettysburg-patch" },
    { ...badge, type: "certificate", item: "gettysburg-certificate" },
  ];
  b.visits = [v];
  expect(progress(parseBackup(b)).badges).toBe(1);
});
it("preserves feelings, older missions and private fields across save and restore", () => {
  const b = emptyBook();
  const v = newVisit("adv-catoctin", "one");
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
it("migrates a single feeling without rewriting on read and respects an explicit empty array", () => {
  const b = emptyBook();
  const v = newVisit("adv-catoctin", "one");
  const raw = JSON.stringify({
    ...b,
    schemaVersion: 1,
    visits: [{ ...v, feelings: undefined, feeling: "proud" }],
  });
  localStorage.setItem(storageKey, raw);
  expect(loadRecords().book.visits[0].feelings).toEqual(["proud"]);
  expect(localStorage.getItem(storageKey)).toBe(raw);
  expect(
    parseBackup({ ...b, schemaVersion: 1, visits: [{ ...v, feeling: "happy" }] }).visits[0]
      .feelings,
  ).toEqual([]);
});
it("rejects incompatible formats, duplicate visits, broken award links and wrong types", () => {
  const b = emptyBook(),
    v = newVisit("adv-antietam", "one");
  for (const changes of [
    { schemaVersion: 3 },
    { app: "other" },
    { active: "someone" },
    { visits: [v, v] },
    { visits: [{ ...v, awards: [badge] }] },
    { previous: [badge, badge] },
    { previous: [{ ...badge, type: "stamp" }] },
    { visits: [{ ...v, children: [] }] },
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

it("keeps the battlefield center unique, both farm awards and the separate suffragist badge", () => {
  const b = emptyBook();
  for (const [park, items] of [
    ["frsp", ["center", "wilderness"]],
    ["frsp", ["center", "spotsylvania"]],
    ["oxhi", ["badge", "patch", "certificate"]],
    ["bepa", ["badge"]],
  ] as const) {
    const v = newVisit("adv-" + park, "one");
    v.awards = items.map((item) => ({
      child: "one",
      item: park + "-jr-" + item,
      type: park === "frsp" ? "patch" : (item as Claim["type"]),
    }));
    b.visits.push(v);
  }
  const stats = progress(parseBackup(b));
  expect(stats.awards.size).toBe(7);
  expect(stats.badges).toBe(5);
});
