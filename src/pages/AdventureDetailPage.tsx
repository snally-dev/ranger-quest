import {
  ArrowLeft,
  MapPin,
  Map as MapIcon,
  ExternalLink,
  NotebookPen,
  Flag,
  Signpost,
} from "lucide-react";
import { findAdventure, guide, poster } from "../data/catalog";
import { IllustratedTrailMap } from "../components/IllustratedTrailMap";
import { awardName } from "../components/Awards";
import { useRecords } from "../context/RecordsContext";
export function Events({ id }: { id?: string }) {
  const today = new Date().toISOString().slice(0, 10);
  const relevant = guide.events.filter((e) => !id || !e.adventure || e.adventure === id);
  const confirmed = relevant.filter(
    (e) => e.status === "confirmed" && e.window && e.window[1] >= today,
  );
  const others = relevant.filter((e) => ["pending", "recurring"].includes(e.status));
  return (
    <section className="paper-card panel">
      <h2>
        <Flag />
        Park happenings
      </h2>
      {confirmed.length ? (
        confirmed.map((e) => (
          <div key={e.id}>
            <a href={e.source} target="_blank" rel="noreferrer">
              {e.name} <ExternalLink size={14} />
            </a>
            <p>
              {e.details} {e.registration}.
            </p>
          </div>
        ))
      ) : (
        <p>No upcoming events confirmed here.</p>
      )}
      {!!others.length && (
        <details>
          <summary>Events to watch · unconfirmed</summary>
          {others.map((e) => (
            <p key={e.id}>
              <a href={e.source} target="_blank" rel="noreferrer">
                {e.name}
              </a>{" "}
              · {e.status === "recurring" ? "Past tradition" : "Awaiting announcement"}
            </p>
          ))}
        </details>
      )}
    </section>
  );
}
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
            <span className="eyebrow">The story</span>
            <h2>{a.title}</h2>
            <p>{a.story}</p>
            <h3>Discovery missions</h3>
            <p>Try one if it catches your eye.</p>
            <ol>
              {Object.entries(a.missions).map(([key, text]) => (
                <li key={key}>{text}</li>
              ))}
            </ol>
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
            <h2>Junior Ranger programs</h2>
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
            {a.items.map((c) => (
              <p key={c.id}>
                {stats.awards.has(c.id) ? "✓ " : ""}
                {c.source ? (
                  <a href={c.source} target="_blank" rel="noreferrer">
                    {awardName(c)}
                  </a>
                ) : (
                  awardName(c)
                )}
                {c.status !== "confirmed" ? " · availability " + c.status : ""}
              </p>
            ))}
            <a className="textlink" href={"#record/" + a.id}>
              <NotebookPen /> Add a journal entry
            </a>
          </section>
          <Events id={a.id} />
        </div>
      </div>
    </>
  );
}
