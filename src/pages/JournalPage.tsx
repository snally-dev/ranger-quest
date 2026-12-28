import { useState } from "react";
import { PenLine, Plus, BookOpen, Printer } from "lucide-react";
import { useRecords } from "../context/RecordsContext";
import { findAdventure, findItem, poster, adventures } from "../data/catalog";
import { prompts } from "./RecordPage";
import { feelingOptions, weatherOptions, labelFor } from "../lib/labels";
import { formatDuration } from "../lib/date";
export function JournalPage() {
  const { book, commit } = useRecords();
  const [adding, show] = useState(false);
  const [id, set] = useState(adventures[0].id);
  const name = (child: string) => book.profiles.find((p) => p.id === child)?.name;
  return (
    <div className="record-page">
      <div className="eyebrow">Family memories</div>
      <div className="heading">
        <h1>Journal</h1>
        <button className="button" onClick={() => show(!adding)} aria-expanded={adding}>
          <Plus />
          New entry
        </button>
      </div>
      {adding && (
        <div className="paper-card panel row">
          <select aria-label="Choose an adventure" value={id} onChange={(e) => set(e.target.value)}>
            {adventures.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <a className="button" href={"#record/" + id}>
            Start entry
          </a>
        </div>
      )}
      {!book.visits.length && !adding && (
        <div className="paper-card panel empty">
          <BookOpen size={50} />
          <h2>What did you discover?</h2>
          <p>Start your first entry after an adventure. You can always come back to add more.</p>
          <a href="#adventures">Find an adventure</a>
        </div>
      )}
      {book.visits.map((v) => {
        const a = findAdventure(v.adventure)!;
        const details = [
          ...v.children.map(name),
          v.family,
          v.miles != null ? v.miles + " mi" : "",
          formatDuration(v.minutes),
          ...v.weather.map((w) => labelFor(weatherOptions, w)),
          v.rating ? "★".repeat(v.rating) : "",
        ].filter(Boolean);
        return (
          <article key={v.id} className="entry paper-card panel">
            <img src={poster(a.art)} alt="" />
            <h2>{a.name}</h2>
            <p>{details.join(" · ")}</p>
            <strong>{v.feelings.map((f) => labelFor(feelingOptions, f)).join(" · ")}</strong>
            {(Object.keys(prompts) as Array<keyof typeof prompts>)
              .filter((k) => v[k] && k !== "notes")
              .map((k) => (
                <div key={k}>
                  <h3>{prompts[k]}</h3>
                  <p>{v[k]}</p>
                </div>
              ))}
            {v.missions.map((k) => (
              <p key={k}>✓ {a.missions[k] ?? "Earlier mission"}</p>
            ))}
            {v.care && <p>✓ I helped care for the park.</p>}
            {v.awards.map((c) => (
              <p key={c.item + c.child}>
                {name(c.child)} · {findItem(c.item)?.name} {c.type}
              </p>
            ))}
            {v.notes && (
              <details className="private">
                <summary>Private notes</summary>
                <p>{v.notes}</p>
              </details>
            )}
            <div className="row actions">
              <a className="textlink" href={"#record/" + v.id}>
                <PenLine size={17} /> Edit entry
              </a>
              <a href={"#adventure/" + a.id}>Park guide</a>
              <button
                className="plain"
                onClick={() => {
                  if (
                    confirm(
                      "Delete this shared entry and its award links for everyone? This cannot be undone.",
                    )
                  )
                    commit({ ...book, visits: book.visits.filter((x) => x !== v) });
                }}
              >
                Delete
              </button>
            </div>
          </article>
        );
      })}
      {!!book.visits.length && (
        <button className="button" onClick={() => window.print()}>
          <Printer /> Print journal
        </button>
      )}
    </div>
  );
}
