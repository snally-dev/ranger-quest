import { Award, Stamp, ScrollText, Shield } from "lucide-react";
import { type Claim } from "../lib/storage";
import { type Item } from "../data/catalog";
export const types = { badge: Award, patch: Shield, certificate: ScrollText, stamp: Stamp };
export const awardName = (item: Item) =>
  item.name + " " + (item.type === "choice" ? "badge or patch" : item.type);
export function AwardPicker({
  items,
  claims,
  change,
  owned,
}: {
  items: Item[];
  claims: Claim[];
  change: (claims: Claim[]) => void;
  owned: Claim[];
}) {
  return (
    <div className="award-list">
      {items.map((item) => {
        const inUse = owned.find((a) => a.item === item.id);
        const picked = claims.find((c) => c.item === item.id);
        const Icon =
          types[picked?.type ?? inUse?.type ?? (item.type === "choice" ? "badge" : item.type)];
        const set = (type?: Claim["type"]) => {
          const others = claims.filter((c) => c !== picked);
          change(type ? [...others, { item: item.id, type }] : others);
        };
        return (
          <div key={item.id} className={"award " + item.type}>
            <Icon />
            {item.type === "choice" && !inUse ? (
              <label>
                {item.name}
                <select
                  aria-label={item.name + " award"}
                  value={picked?.type ?? ""}
                  onChange={(e) => set(e.target.value as Claim["type"])}
                >
                  <option value="">None</option>
                  <option value="badge">Badge</option>
                  <option value="patch">Patch</option>
                </select>
              </label>
            ) : (
              <label>
                <input
                  type="checkbox"
                  checked={!!picked}
                  onChange={() =>
                    set(picked ? undefined : (inUse?.type ?? (item.type as Claim["type"])))
                  }
                />
                {inUse ? item.name + " " + inUse.type : awardName(item)}
                {item.status !== "confirmed" && !inUse ? " · availability " + item.status : ""}
                {inUse ? " · already recorded" : ""}
              </label>
            )}
          </div>
        );
      })}
    </div>
  );
}
