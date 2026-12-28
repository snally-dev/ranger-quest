import { ArrowRight, ChevronRight, Compass, MapPin, Feather, BookOpen, Star } from "lucide-react";
import { useRecords } from "../context/RecordsContext";
import {
  adventures,
  assetUrl,
  findAdventure,
  findItem,
  goals,
  guide,
  poster,
} from "../data/catalog";
import { BadgeImage } from "../components/BadgeImage";
import { Events } from "./AdventureDetailPage";

export function HomePage() {
  const { stats, book } = useRecords();
  const visited = new Set(stats.visits.map((v) => v.adventure));
  const next =
    adventures.find((a) => book.saved.includes(a.id) && !visited.has(a.id)) ??
    adventures.find((a) => !visited.has(a.id)) ??
    adventures[stats.visits.length % adventures.length];
  const recent = stats.visits.find((v) => v.memory || v.discovery);
  const previews = stats.achievements
    .slice()
    .sort((a, b) => Number(b.earned) - Number(a.earned))
    .slice(0, 3);
  const latest = [
    ...new Map(
      stats.visits
        .flatMap((v) => v.awards)
        .filter((c) => c.child === book.active)
        .map((c) => [c.item, c]),
    ).values(),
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
      value: stats.visits.length,
      total: goals.adventures,
      href: "#journal",
    },
    {
      label: "Parks explored",
      image: "peaks",
      value: stats.parks.size,
      total: guide.parks.length,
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
      <div className="split home">
        <section>
          <div className="heading">
            <h2>
              <Compass />
              Next adventure
            </h2>
            <a href="#adventures">
              View all <ChevronRight />
            </a>
          </div>
          <a className="next paper-card" href={"#adventure/" + next.id}>
            <img src={poster(next.art)} alt="" />
            <div>
              <span className="eyebrow">{next.kind} adventure</span>
              <h3>{next.name}</h3>
              <p>
                <MapPin size={16} />
                {next.place.location}
              </p>
              <span className="textlink">
                Explore park <ArrowRight size={17} />
              </span>
            </div>
          </a>
        </section>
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
        <section className="paper-card panel">
          <h2>
            <Feather />
            Field notes
          </h2>
          {recent ? (
            <>
              <blockquote>“{recent.memory || recent.discovery}”</blockquote>
              <a href="#journal">{findAdventure(recent.adventure)?.name}</a>
            </>
          ) : (
            <>
              <p>What made you stop and look a little closer?</p>
              <a className="textlink" href="#journal">
                Open journal <ArrowRight size={16} />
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
        </section>
        <Events />
      </div>
    </>
  );
}
