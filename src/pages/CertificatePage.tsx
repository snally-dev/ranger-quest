import { useState } from "react";
import { ArrowLeft, Printer } from "lucide-react";
import { useRecords } from "../context/RecordsContext";
import { badgeUrl } from "../data/catalog";
export function CertificatePage() {
  const { stats, book, commit } = useRecords();
  const [memory, set] = useState(stats.profile.memory);
  const [saved, mark] = useState(false);
  return (
    <div className="record-page">
      <a className="back-link" href="#collection">
        <ArrowLeft />
        Back to collection
      </a>
      {stats.complete ? (
        <>
          <article className="certificate paper-card">
            <div className="eyebrow">Ranger Quest · Our Junior Ranger Adventures</div>
            <h1>Certificate of Discovery</h1>
            <img src={badgeUrl("discovery")} width="150" alt="" />
            <h2>{stats.profile.name}</h2>
            <p>
              For exploring {stats.parks.size} parks, completing {stats.visits.length} adventures
              and earning {stats.badges} new Junior Ranger badges or patches.
            </p>
            {stats.profile.memory && <blockquote>“{stats.profile.memory}”</blockquote>}
            <p>With love, from your family</p>
            <small>Family keepsake · Unofficial Ranger Quest certificate</small>
          </article>
          <form
            className="paper-card panel"
            onSubmit={(e) => {
              e.preventDefault();
              mark(
                commit({
                  ...book,
                  profiles: book.profiles.map((p) => (p.id === book.active ? { ...p, memory } : p)),
                }),
              );
            }}
          >
            <label>
              If you could relive one moment, which would you choose?
              <textarea
                maxLength={300}
                value={memory}
                onChange={(e) => {
                  mark(false);
                  set(e.target.value);
                }}
              />
            </label>
            <button className="button">Save memory</button> {saved && "Saved"}
          </form>
          <button className="button" onClick={() => window.print()}>
            <Printer /> Print certificate
          </button>
        </>
      ) : (
        <h2>Reach both goals to unlock your certificate.</h2>
      )}
    </div>
  );
}
