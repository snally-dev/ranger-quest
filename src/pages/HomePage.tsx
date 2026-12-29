import { ArrowRight, ChevronRight, Compass, Feather, BookOpen, Star } from "lucide-react";
import { useRecords } from "../context/RecordsContext";
import { ParkFact } from "../components/ParkFact";
import {
  type AdventureDefinition,
  assetUrl,
  findAdventure,
  findItem,
  goals,
  parkCount,
  poster,
} from "../data/catalog";
import { BadgeImage } from "../components/BadgeImage";

export function HomePage({ park, shuffle }: { park: AdventureDefinition; shuffle?: () => void }) {
  const { stats } = useRecords();
  const recent = stats.visits.find((v) => v.memory || v.discovery);
  const previews = stats.achievements
    .slice()
    .sort((a, b) => Number(b.earned) - Number(a.earned))
    .slice(0, 3);
  const latest = [
    ...new Map(stats.visits.flatMap((v) => v.awards).map((c) => [c.item, c])).values(),
  ].slice(0, 3);
  const metrics = [
    {
      label: "Official badges",
      image: "medal",
      value: stats.badges,
      total: goals.badges,
      href: "#collection/official",
    },
    {
      label: "Adventures",
      image: "boots",
      value: stats.adventuresCompleted,
      total: goals.adventures,
      href: "#journal",
    },
    {
      label: "Parks explored",
      image: "peaks",
      value: stats.parks.size,
      total: parkCount,
      href: "#adventures",
    },
  ];
  return (
    <>
      <section className="cover" style={{ backgroundImage: "url(" + poster("cover") + ")" }}>
        <div>
          <div className="eyebrow ornament">
            <i />
            <Star size={15} fill="currentColor" />
            <i />
          </div>
          <h1>
            Adventure
            <br />
            Passport
          </h1>
          <p>Every badge has a story.</p>
          <a className="button" href="#adventures">
            <Compass size={21} /> Explore adventures <ArrowRight size={18} />
          </a>
        </div>
      </section>
      <section className="metrics paper-card" aria-label="Passport progress">
        {metrics.map((m) => (
          <a key={m.image} href={m.href}>
            <img src={assetUrl("branding/" + m.image + ".webp")} alt="" />
            <div>
              <h3>{m.label}</h3>
              <strong>
                {m.value} <small>/ {m.total}</small>
              </strong>
              <div className="track">
                <i style={{ width: Math.min((m.value / m.total) * 100, 100) + "%" }} />
              </div>
            </div>
          </a>
        ))}
      </section>
      {stats.complete && (
        <p>
          <a className="button" href="#certificate">
            Open your family certificate <ArrowRight />
          </a>
        </p>
      )}
      <ParkFact park={park} shuffle={shuffle} />
      <div className="split home">
        <section>
          <div className="heading">
            <h2>
              <BookOpen />
              Badge book
            </h2>
            <a href="#collection">
              Collection <ChevronRight />
            </a>
          </div>
          <div className="paper-card shelf">
            <div className="badges">
              {previews.map((a) => (
                <a key={a.id} href="#collection">
                  <BadgeImage {...a} preview />
                  <strong>{a.name}</strong>
                </a>
              ))}
            </div>
            <span>
              {stats.achievements.filter((a) => a.earned).length} of {stats.achievements.length}{" "}
              Ranger Quest achievements
            </span>
          </div>
        </section>
        <section>
          <div className="heading">
            <h2>
              <Feather />
              Field notes
            </h2>
            <a href="#journal">
              Journal <ChevronRight />
            </a>
          </div>
          <div className="paper-card panel field-notes">
            {recent ? (
              <>
                <blockquote>“{recent.memory || recent.discovery}”</blockquote>
                <a href="#journal">{findAdventure(recent.adventure)?.name}</a>
              </>
            ) : (
              <>
                <p>What made you stop and look a little closer?</p>
                <a className="textlink" href="#journal">
                  Write a memory <ArrowRight size={16} />
                </a>
              </>
            )}
            {latest.length > 0 && (
              <>
                <h3>Latest collectibles</h3>
                {latest.map((c) => (
                  <p key={c.item}>
                    {findAdventure(findItem(c.item)!.adventure)?.name} · {findItem(c.item)?.name}{" "}
                    {c.type}
                  </p>
                ))}
              </>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
