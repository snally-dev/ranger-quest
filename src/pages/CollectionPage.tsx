import { useState } from "react";
import { useRecords } from "../context/RecordsContext";
import { BadgeImage } from "../components/BadgeImage";
import { AwardPicker, types, awardName } from "../components/Awards";
import { adventures, goals } from "../data/catalog";
export function CollectionPage({ official }: { official: boolean }) {
  const { stats, book, commit } = useRecords();
  const [tab, setTab] = useState(official ? "Official awards" : "Achievements");
  const [selected, select] = useState(adventures[0].id);
  const [shelf, setShelf] = useState<"all" | "earned" | "waiting">("all");
  const a = adventures.find((p) => p.id === selected)!;
  const displayedAdventures = adventures.filter((p) => {
    const earned = p.items.some((item) => stats.awards.has(item.id));
    return shelf === "all" || (shelf === "earned" ? earned : !earned);
  });
  return (
    <>
      <div className="eyebrow">Adventure passport</div>
      <h1>Collection</h1>
      <div className="chips">
        {["Achievements", "Official awards", "Earlier awards"].map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      {tab === "Achievements" ? (
        <>
          <p>
            Family achievements in Ranger Quest ·{" "}
            {stats.achievements.filter((a) => a.earned).length} of {stats.achievements.length}{" "}
            unlocked
          </p>
          <div className="paper-card album badges">
            {stats.achievements.map((b) => (
              <div key={b.id}>
                <BadgeImage {...b} />
                <h3>{b.name}</h3>
                <span>{b.earned ? "Unlocked" : b.hint}</span>
              </div>
            ))}
          </div>
          <div className="paper-card panel">
            <h2>Family certificate</h2>
            {stats.complete ? (
              <a href="#certificate">View and print certificate</a>
            ) : (
              <p>
                Record at least {goals.adventures} adventures and earn {goals.badges} new official
                badges or patches to open your certificate.
              </p>
            )}
          </div>
        </>
      ) : tab === "Official awards" ? (
        <>
          <div className="row totals">
            {Object.entries(types).map(([type, Icon]) => (
              <strong key={type} className={type}>
                <Icon />
                {[...stats.awards.values()].filter((v) => v.type === type).length}{" "}
                {[...stats.awards.values()].filter((v) => v.type === type).length === 1
                  ? type
                  : type === "patch"
                    ? "patches"
                    : type + "s"}
              </strong>
            ))}
          </div>
          <p>
            New badges and patches toward the quest · {stats.badges} of {goals.badges}. Record
            awards in your journal. Only confirmed badge and patch types count toward the goal. The
            park illustrations are our own.
          </p>
          <div
            className="collection-shelf-tools"
            role="group"
            aria-label="Filter official award collection"
          >
            <div className="chips">
              {(
                [
                  ["all", "All places"],
                  ["earned", "In my book"],
                  ["waiting", "Still to discover"],
                ] as const
              ).map(([value, label]) => (
                <button key={value} aria-pressed={shelf === value} onClick={() => setShelf(value)}>
                  {label}
                </button>
              ))}
            </div>
            <span aria-live="polite">
              {displayedAdventures.length} {displayedAdventures.length === 1 ? "place" : "places"}
            </span>
          </div>
          <div className="paper-card album badges">
            {!displayedAdventures.length && (
              <div className="empty-shelf">
                {shelf === "earned" ? (
                  <>
                    <h3>Your first keepsake goes here</h3>
                    <p>
                      Record what you collected in your journal, or add an award you already had
                      under Earlier awards.
                    </p>
                    <a href="#journal">Open journal</a>
                  </>
                ) : (
                  <>
                    <h3>A keepsake from every place!</h3>
                    <button onClick={() => setShelf("all")}>See the whole book</button>
                  </>
                )}
              </div>
            )}
            {displayedAdventures.map((p) => {
              const owned = p.items.filter((c) => stats.awards.has(c.id));
              return (
                <a href={"#adventure/" + p.id} key={p.id}>
                  <BadgeImage id={p.art} name={p.name} earned={!!owned.length} />
                  <h3>{p.name}</h3>
                  {owned.length ? (
                    owned.map((c) => {
                      const type = stats.awards.get(c.id)!.type,
                        Icon = types[type];
                      return (
                        <span className={type} key={c.id}>
                          <Icon size={16} />
                          {c.name} {type}
                          {stats.previous.some((x) => x.item === c.id) ? " · earlier" : ""}
                        </span>
                      );
                    })
                  ) : (
                    <span>
                      {p.items
                        .filter((c) => c.status === "confirmed")
                        .map(awardName)
                        .join(" · ") || "Ask the park about its program award"}
                    </span>
                  )}
                </a>
              );
            })}
          </div>
        </>
      ) : (
        <div className="paper-card panel">
          <h2>Before this quest</h2>
          <p>
            Check the awards you already had. These go into the collection but never count as new.
            Changes save immediately.
          </p>
          <select
            aria-label="Earlier award destination"
            value={selected}
            onChange={(e) => select(e.target.value)}
          >
            {adventures.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <AwardPicker
            items={a.items}
            claims={book.previous}
            owned={book.visits.flatMap((v) => v.awards)}
            change={(previous) => commit({ ...book, previous })}
          />
        </div>
      )}
    </>
  );
}
