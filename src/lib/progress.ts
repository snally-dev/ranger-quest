import { findAdventure, findItem, guide, goals } from "../data/catalog";
import type { Book, Claim } from "./storage";
const qualifiesForNpsGoal = (claim: Claim) => {
  const item = findItem(claim.item);
  const program = guide.programs.find((p) => p.id === item?.program);
  if (!item || item.status !== "confirmed" || !program || program.availability !== "confirmed")
    return false;
  const host = new URL(program.source).hostname;
  return (
    (claim.type === "badge" || claim.type === "patch") &&
    (host === "nps.gov" || host.endsWith(".nps.gov"))
  );
};
export function progress(b: Book) {
  const { profile, visits, previous } = b;
  const awards = new Map([...previous, ...visits.flatMap((v) => v.awards)].map((c) => [c.item, c]));
  const badges = [...awards.values()].filter(
    (a) => qualifiesForNpsGoal(a) && !previous.some((c) => c.item === a.item),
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
  return {
    profile,
    visits,
    qualifyingVisits: visits,
    adventuresCompleted: visits.length,
    awards,
    previous,
    badges,
    parks,
    complete,
    achievements,
  };
}
