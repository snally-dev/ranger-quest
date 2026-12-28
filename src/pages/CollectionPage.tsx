import { useState } from "react";
import { useRecords } from "../context/RecordsContext";
import { BadgeImage } from "../components/BadgeImage";
import { AwardPicker, types, awardName } from "../components/Awards";
import { adventures, goals } from "../data/catalog";
export function CollectionPage({ official }: { official: boolean }) {
  const { stats, book, commit } = useRecords();
  const [tab, setTab] = useState(official ? "Official awards" : "Achievements");
  const [selected, select] = useState(adventures[0].id);
  const a = adventures.find((p) => p.id === selected)!;
  return (
    <>
      <div className="eyebrow">{stats.profile.name}’s passport</div>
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
            New badges and patches toward the quest · {stats.badges} of {goals.badges}. Record an
            award through a journal entry. The park illustrations are our own.
          </p>
          <div className="paper-card album badges">
            {adventures.map((p) => {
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
                        .join(" · ") || "Check with the park"}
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
            Check what {stats.profile.name} already had. These go into the collection but never
            count as new. Changes save immediately.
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
            child={book.active}
            claims={book.previous}
            owned={book.visits.flatMap((v) => v.awards)}
            change={(previous) => commit({ ...book, previous })}
          />
        </div>
      )}
    </>
  );
}
