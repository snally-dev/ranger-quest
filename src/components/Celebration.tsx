import { useEffect, useRef } from "react";
import { useRecords } from "../context/RecordsContext";
import { badgeUrl } from "../data/catalog";
export function Celebration() {
  const { celebration, celebrate, stats } = useRecords();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (celebration.length) ref.current?.showModal();
  }, [celebration]);
  if (!celebration.length) return null;
  return (
    <dialog ref={ref} aria-labelledby="congrats" onClose={() => celebrate([])}>
      <div className="eyebrow">Ranger Quest achievements</div>
      <h2 id="congrats">Look what you earned!</h2>
      <div className="row">
        {stats.achievements
          .filter((a) => celebration.includes(a.id))
          .map((a) => (
            <div key={a.id}>
              <img width="108" src={badgeUrl(a.id)} alt="" />
              <p>{a.name}</p>
            </div>
          ))}
      </div>
      <div className="row">
        <button className="button" onClick={() => ref.current?.close()}>
          Keep exploring
        </button>
        <a
          href={stats.complete ? "#certificate" : "#collection"}
          onClick={() => ref.current?.close()}
        >
          {stats.complete ? "View certificate" : "My collection"}
        </a>
      </div>
    </dialog>
  );
}
