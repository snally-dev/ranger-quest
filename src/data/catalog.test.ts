import { describe, it, expect } from "vite-plus/test";
import { existsSync, readFileSync } from "node:fs";
import { adventures, guide, parseGuide } from "./catalog";
import { emptyBook } from "../lib/storage";
import { progress } from "../lib/progress";
describe("field guide", () => {
  it("retains stable references independent of order and allows growth", () => {
    const input = structuredClone(guide);
    input.adventures.reverse();
    const original = input.adventures[0];
    input.adventures.push({ ...original, id: "another-visit" });
    input.programs.push({
      ...guide.programs[0],
      id: "another-program",
      adventure: "another-visit",
    });
    expect(parseGuide(input).adventures).toHaveLength(adventures.length + 1);
    expect(adventures.filter((a) => a.kind === "Flagship").length).toBeGreaterThanOrEqual(12);
    expect(adventures.filter((a) => a.kind === "Bonus").length).toBeGreaterThanOrEqual(5);
  });
  it("requires NPS evidence for the history and confirmed program at every stop", () => {
    for (const a of adventures) {
      expect(new URL(a.historySource).hostname).toMatch(/\.nps\.gov$/);
      expect(a.story.trim().split(/\s+/).length).toBeGreaterThanOrEqual(100);
      expect(a.story.trim().split(/\s+/).length).toBeLessThanOrEqual(160);
      expect(a.facts.length).toBeGreaterThanOrEqual(5);
      expect(a.facts.length).toBeLessThanOrEqual(8);
      expect(a.discover.length).toBeGreaterThanOrEqual(3);
      expect(a.discover.length).toBeLessThanOrEqual(5);
      expect(
        a.programs.some(
          (p) => p.availability === "confirmed" && new URL(p.source).hostname.endsWith(".nps.gov"),
        ),
      ).toBe(true);
    }
  });
  it("refuses duplicates, unsupported claims, broken references and missing verification", () => {
    for (const mutate of [
      (g: typeof guide) => g.adventures.push(g.adventures[0]),
      (g: typeof guide) => (g.programs[0].checked = ""),
      (g: typeof guide) =>
        (g.programs.find((p) => p.id === "prog-angler")!.source = "https://example.com"),
      (g: typeof guide) => delete g.adventures.find((a) => a.sketch)!.sketchTitle,
      (g: typeof guide) => (g.programs[0].availability = "unknown"),
      (g: typeof guide) => (g.collectibles[0].adventure = "missing"),
      (g: typeof guide) => delete g.collectibles.find((c) => c.id === "cato-stamp")!.details,
      (g: typeof guide) =>
        (g.collectibles.find((c) => c.id === "cato-stamp")!.source = "https://example.com"),
      (g: typeof guide) => (g.adventures[0].park = "missing"),
      (g: typeof guide) => (g.adventures[0].historySource = "https://example.com"),
      (g: typeof guide) => (g.adventures[0].facts = g.adventures[0].facts.slice(0, 4)),
      (g: typeof guide) => (g.adventures[0].facts[1] = g.adventures[0].facts[0]),
      (g: typeof guide) =>
        g.programs
          .filter((p) => p.adventure === g.adventures[0].id)
          .forEach((p) => {
            p.source = "https://nps.gov.example.org/adventure";
          }),
      (g: typeof guide) => (g.adventures[0].missions = {}),
    ]) {
      const g = structuredClone(guide);
      mutate(g);
      expect(() => parseGuide(g)).toThrow();
    }
  });
  it("keeps the printed trail distances and program-specific instructions in the guide", () => {
    for (const [park, miles] of [
      ["antietam", "1.8"],
      ["monocacy", "1.9"],
      ["blue-blazes", "0.6"],
    ]) {
      const svg = readFileSync("public/maps/" + park + "-map.svg", "utf8");
      expect(svg).toContain(miles + " mi");
      expect(svg).not.toMatch(/Provided trail rating|ft gain/);
    }
    const details = (id: string) => guide.programs.find((p) => p.id === id)!.details;
    expect(details("prog-chesapeake")).toContain("nine for 8–9");
    expect(details("prog-chesapeake")).not.toContain("patch");
    expect(details("prog-greatfalls-jr")).toMatch(/both specially marked pages/);
    expect(details("prog-shenandoah-jr")).toMatch(/virtual program/);
    expect(guide.adventures.find((a) => a.park === "rocr")!.discover.join(" ")).not.toMatch(
      /Nature Center/,
    );
  });
  it("ships every scene, sketch, and pair of collectible images", () => {
    for (const a of adventures) {
      expect(existsSync("public/art/" + a.art + ".webp")).toBe(true);
      if (a.trailMap)
        for (const f of [a.trailMap.image, a.trailMap.fallbackImage])
          expect(existsSync("public/" + f)).toBe(true);
    }
    for (const id of [
      ...adventures.map((a) => a.art),
      ...progress(emptyBook()).achievements.map((a) => a.id),
    ])
      for (const suffix of ["", "-locked"])
        expect(
          readFileSync("public/badges/" + id + suffix + ".webp").toString("ascii", 8, 12),
        ).toBe("WEBP");
  });
  it("has a distinct installation and no forced worker takeover", () => {
    const worker = readFileSync("scripts/service-worker.js", "utf8");
    expect(worker).toContain("snally-ranger-quest-");
    expect(worker).not.toMatch(/skipWaiting|christmas-hikes|navigate\(/);
    const m = JSON.parse(readFileSync("public/branding/manifest.webmanifest", "utf8"));
    expect(m.scope).toBe("/ranger-quest/");
    expect(m.id).toBe(m.scope);
  });
});
