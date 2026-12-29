import { Bookmark, Check, MapPin, Search } from "lucide-react";
import { adventures, guide, tags, poster } from "../data/catalog";
import { useRecords } from "../context/RecordsContext";
export const initialBrowse = { search: "", filter: "All", distance: "" };
type Browse = typeof initialBrowse;
export function AdventuresPage({
  browse,
  update,
}: {
  browse: Browse;
  update: (next: Browse) => void;
}) {
  const { book, stats, commit } = useRecords();
  const { search, filter, distance } = browse;
  const results = adventures.filter(
    (a) =>
      [
        a.name,
        a.title,
        a.place.location,
        ...a.programs.map((p) => p.name),
        ...a.items.map((c) => c.name + " " + c.type),
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase()) &&
      (!distance || book.distances[a.id] <= Number(distance)) &&
      (filter === "All" ||
        filter === a.kind ||
        a.tags.some((t) => t === filter) ||
        (filter === "Saved" && book.saved.includes(a.id))),
  );
  return (
    <>
      <div className="eyebrow">Field guide</div>
      <h1>Adventures</h1>
      <div className="filters">
        <label className="search">
          <Search />
          <input
            type="search"
            placeholder="Search parks, places or awards"
            aria-label="Search adventures"
            value={search}
            onChange={(e) => update({ ...browse, search: e.target.value })}
          />
        </label>
        <select
          aria-label="Distance from home"
          value={distance}
          onChange={(e) => update({ ...browse, distance: e.target.value })}
        >
          <option value="">Distance from home</option>
          {[25, 50, 75, 100, 150].map((d) => (
            <option key={d} value={d}>
              Within {d} miles
            </option>
          ))}
        </select>
      </div>
      {distance && (
        <p>
          Only parks with saved distances appear here. <a href="#settings">Set miles from home</a>
        </p>
      )}
      <div className="chips">
        {["All", "Flagship", "Bonus", ...tags, "Saved"].map((t) => (
          <button
            key={t}
            aria-pressed={filter === t}
            onClick={() => update({ ...browse, filter: t })}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="row browse-count">
        <span role="status">
          {results.length} of {adventures.length} adventures
        </span>
        {(search || distance || filter !== "All") && (
          <button onClick={() => update(initialBrowse)}>Clear filters</button>
        )}
      </div>
      <div className="grid">
        {results.map((a) => {
          const saved = book.saved.includes(a.id);
          const count = stats.visits.filter((v) => v.adventure === a.id).length;
          return (
            <article key={a.id} className="paper-card adventure-card">
              <a href={"#adventure/" + a.id}>
                <img loading="lazy" src={poster(a.art)} alt="" />
                <div>
                  <span className="eyebrow">
                    {a.kind} · {a.title}
                  </span>
                  <h3>{a.name}</h3>
                  <span className="meta">
                    <MapPin size={16} />
                    {a.place.location}
                    {book.distances[a.id] != null ? " · " + book.distances[a.id] + " mi" : ""}
                    {!!count && (
                      <>
                        <Check size={16} /> Visited
                      </>
                    )}
                  </span>
                </div>
              </a>
              <button
                aria-label={"Save " + a.name}
                aria-pressed={saved}
                onClick={() =>
                  commit({
                    ...book,
                    saved: saved ? book.saved.filter((i) => i !== a.id) : [...book.saved, a.id],
                  })
                }
              >
                <Bookmark fill={saved ? "currentColor" : "none"} />
              </button>
            </article>
          );
        })}
      </div>
      {!results.length && <p>No matches. Try another filter or bookmark a park to save it here.</p>}
      <details className="paper-card panel other-programs">
        <summary>National and thematic NPS programs</summary>
        <p>
          These official programs are separate from destination visits. The Night Explorer currently
          offers a digital award, and the Chesapeake Bay booklet needs a fresh review before its
          physical award can be confirmed.
        </p>
        <div className="supplemental-list">
          {guide.supplementalPrograms.map((program) => (
            <div className="supplemental-item" key={program.id}>
              <span className="eyebrow">
                {program.classification.replaceAll("-", " ")} · {program.availability}
              </span>
              <h3>{program.name}</h3>
              <p>{program.details}</p>
              <a href={program.source} target="_blank" rel="noreferrer">
                Official program source
              </a>
            </div>
          ))}
        </div>
      </details>
    </>
  );
}
