import { useState } from "react";
import { Shuffle, Sparkles } from "lucide-react";
import { type AdventureDefinition, badgeUrl } from "../data/catalog";

export function ParkFact({ park, shuffle }: { park: AdventureDefinition; shuffle?: () => void }) {
  const [index, setIndex] = useState(() => Math.floor(Math.random() * park.facts.length));
  const fact = park.facts[index % park.facts.length];
  return (
    <aside className="park-fact paper-card fact-home" aria-label="Did you know?">
      <img src={badgeUrl(park.art)} width="92" height="92" alt="" />
      <div aria-live="polite" aria-atomic="true">
        <div className="eyebrow">
          <Sparkles size={16} /> Did you know?
        </div>
        <p>{fact.text}</p>
        <a href={"#adventure/" + park.id}>{park.name}</a>
      </div>
      <button
        onClick={() => {
          setIndex((index + 1) % park.facts.length);
          shuffle?.();
        }}
      >
        <Shuffle size={17} />
        Another fact
      </button>
    </aside>
  );
}
