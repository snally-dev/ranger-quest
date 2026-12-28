import { findAdventure, findItem, goals } from "../data/catalog";
import type { Book, Claim } from "./storage";
export const isBadge = (a: Claim) => a.type === "badge" || a.type === "patch";
export function progress(b: Book, child = b.active) {
  const profile = b.profiles.find((p) => p.id === child)!;
  const visits = b.visits.filter((v) => v.children.includes(child));
  const previous = b.previous.filter((a) => a.child === child);
  const awards = new Map(
    [...previous, ...visits.flatMap((v) => v.awards.filter((a) => a.child === child))].map((c) => [
      c.item,
      c,
    ]),
  );
  const badges = [...awards.values()].filter(
    (a) =>
      isBadge(a) &&
      findItem(a.item)?.countsTowardGoal !== false &&
      !previous.some((c) => c.item === a.item),
  ).length;
  const places = visits.map((v) => findAdventure(v.adventure)!);
  const parks = new Set(places.map((a) => a.park));
  const complete = visits.length >= goals.adventures && badges >= goals.badges;
  const achievements = [
    { id: "first", name: "First Adventure", hint: "Record a visit", earned: visits.length > 0 },
    {
      id: "history",
      name: "History Explorer",
      hint: "Explore two historic places",
      earned:
        new Set(places.filter((p) => p.tags.includes("History")).map((p) => p.park)).size >= 2,
    },
    {
      id: "nature",
      name: "Nature Detective",
      hint: "Write a discovery on a nature adventure",
      earned: visits.some((v, i) => places[i].tags.includes("Nature") && v.discovery.trim()),
    },
    {
      id: "trail",
      name: "Trail Explorer",
      hint: "Record a hike with miles",
      earned: visits.some((v) => v.miles && v.miles > 0),
    },
    {
      id: "ranger",
      name: "Ranger’s Apprentice",
      hint: "Record a ranger conversation",
      earned: visits.some((v) => v.ranger.trim()),
    },
    {
      id: "care",
      name: "Conservation Champion",
      hint: "Record caring for a park",
      earned: visits.some((v) => v.care),
    },
    {
      id: "dozen",
      name: "Twelve Adventures",
      hint: "Record twelve outings",
      earned: visits.length >= 12,
    },
    {
      id: "discovery",
      name: "Quest of Discovery",
      hint: "Reach both passport goals",
      earned: complete,
    },
  ];
  return { profile, visits, awards, previous, badges, parks, complete, achievements };
}
