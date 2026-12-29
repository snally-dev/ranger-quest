import {
  ArrowLeft,
  MapPin,
  Map as MapIcon,
  ExternalLink,
  NotebookPen,
  Signpost,
} from "lucide-react";
import { findAdventure, poster } from "../data/catalog";
import { IllustratedTrailMap } from "../components/IllustratedTrailMap";
import { awardName, types } from "../components/Awards";
import { useRecords } from "../context/RecordsContext";
export function Missing() {
  return (
    <>
      <h1>Page not found</h1>
      <a href="#adventures">Browse adventures</a>
    </>
  );
}
export function AdventureDetailPage({ slug }: { slug: string }) {
  const a = findAdventure(slug);
  const { stats } = useRecords();
  if (!a) return <Missing />;
  const count = stats.visits.filter((v) => v.adventure === a.id).length;
  return (
    <>
      <a className="back-link" href="#adventures">
        <ArrowLeft /> Adventures
      </a>
      <section className="detail paper-card">
        <img src={poster(a.art)} alt="" />
        <div className="panel">
          <div className="eyebrow">
            {a.kind} · {a.title}
          </div>
          <h1>{a.name}</h1>
          <p className="meta">
            <MapPin />
            {a.place.location}
          </p>
          <p>{a.tags.join(" · ")}</p>
          <a className="button" href={"#record/" + a.id}>
            <NotebookPen /> {count ? "Record another visit" : "Record visit"}
          </a>
          {!!count && (
            <p>
              <a href="#journal">
                {count} journal {count === 1 ? "entry" : "entries"}
              </a>
            </p>
          )}
        </div>
      </section>
      <div className="split">
        <div>
          <section className="paper-card panel story">
            <span className="eyebrow">A little history</span>
            <h2>{a.title}</h2>
            <p>{a.story}</p>
            <a className="textlink" href={a.historySource} target="_blank" rel="noreferrer">
              More from the National Park Service <ExternalLink size={15} />
            </a>
            <details className="field-guide-section">
              <summary>Did you know? · {a.facts.length} facts</summary>
              <ul className="fact-list">
                {a.facts.map((fact, i) => (
                  <li key={fact.source + i}>
                    {fact.text}{" "}
                    <a href={fact.source} target="_blank" rel="noreferrer">
                      Official source <ExternalLink size={13} />
                    </a>
                  </li>
                ))}
              </ul>
            </details>
            <details className="field-guide-section">
              <summary>Hidden detail</summary>
              <p>{a.hiddenDetail}</p>
            </details>
            <details className="field-guide-section">
              <summary>Things to discover</summary>
              <ul>
                {a.discover.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </details>
            <details className="field-guide-section">
              <summary>Exploration missions</summary>
              <p>Try one if it catches your eye.</p>
              <ol>
                {Object.entries(a.missions).map(([key, text]) => (
                  <li key={key}>{text}</li>
                ))}
              </ol>
            </details>
            <details className="field-guide-section ride-question">
              <summary>Question for the ride home</summary>
              <p>{a.rideQuestion}</p>
            </details>
            <details className="field-guide-section little-explorer">
              <summary>Little explorer</summary>
              <p>{a.littleExplorer}</p>
            </details>
          </section>
          <section className="paper-card panel">
            <h2>Explore at your own pace</h2>
            <p>{a.explore}</p>
            <div className="row links">
              <a href={a.place.map} target="_blank" rel="noreferrer">
                <MapIcon />
                Official map
              </a>
              <a href={a.place.directions} target="_blank" rel="noreferrer">
                <Signpost />
                Directions
              </a>
              <a href={a.place.guide} target="_blank" rel="noreferrer">
                <ExternalLink />
                Park guide
              </a>
            </div>
            <p className="muted">
              Check fees, accessibility, hours and closures with the park. Official links need a
              connection.
            </p>
          </section>
          <IllustratedTrailMap hike={a} />
        </div>
        <div>
          <section className="paper-card panel">
            <h2>NPS Junior Ranger</h2>
            {a.programs.map((p) => (
              <div key={p.id} className="program">
                <span className="eyebrow">{p.availability}</span>
                <h3>{p.name}</h3>
                <p>{p.details}</p>
                <a href={p.source} target="_blank" rel="noreferrer">
                  Official details <ExternalLink size={15} />
                </a>
                {p.more && (
                  <a className="more-link" href={p.more} target="_blank" rel="noreferrer">
                    {p.more.includes(".pdf") ? "Activity guide" : "More information"}{" "}
                    <ExternalLink size={15} />
                  </a>
                )}
              </div>
            ))}
          </section>
          <section className="paper-card panel">
            <h2>Collectibles</h2>
            <ul className="park-keepsakes">
              {a.items.map((c) => {
                const owned = stats.awards.get(c.id);
                const Icon = types[owned?.type ?? (c.type === "choice" ? "badge" : c.type)];
                const label = owned ? c.name + " " + owned.type : awardName(c);
                return (
                  <li key={c.id} className={c.type}>
                    <Icon size={22} aria-hidden="true" />
                    <div>
                      {c.source ? (
                        <a href={c.source} target="_blank" rel="noreferrer">
                          {label} <ExternalLink size={14} />
                        </a>
                      ) : (
                        <strong>{label}</strong>
                      )}
                      {owned && <span className="collected">✓ In my book</span>}
                      {c.status !== "confirmed" && (
                        <p className="muted">
                          {c.status === "unknown"
                            ? "Availability unverified. Check with a ranger."
                            : "Availability · " + c.status}
                        </p>
                      )}
                      {c.details && <p>{c.details}</p>}
                    </div>
                  </li>
                );
              })}
            </ul>
            <a className="textlink" href={"#record/" + a.id}>
              <NotebookPen /> Add a journal entry
            </a>
          </section>
        </div>
      </div>
    </>
  );
}
