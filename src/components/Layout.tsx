import type { ReactNode } from "react";
import { House, Compass, Award, BookOpen, Settings, ChevronDown } from "lucide-react";
import { useRecords } from "../context/RecordsContext";
import { assetUrl, poster } from "../data/catalog";
import type { Route } from "../lib/router";

const navItems = [
  { page: "home", label: "Home", Icon: House },
  { page: "adventures", label: "Adventures", Icon: Compass },
  { page: "collection", label: "Collection", Icon: Award },
  { page: "journal", label: "Journal", Icon: BookOpen },
  { page: "settings", label: "Settings", Icon: Settings },
] as const;

export function Layout({ route, children }: { route: Route; children: ReactNode }) {
  const { book, stats, commit, blocked, error, setError } = useRecords();
  const activePage =
    route.page === "adventure"
      ? "adventures"
      : route.page === "record"
        ? "journal"
        : route.page === "certificate"
          ? "collection"
          : route.page;
  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        Skip to content
      </a>
      <header className="site-header">
        <div className="wrap">
          <a className="brand" href="#home">
            <img src={assetUrl("branding/icon-192.png")} alt="" />
            <div>
              <strong>Ranger Quest</strong>
              <span>Our Junior Ranger Adventures</span>
            </div>
          </a>
          <nav aria-label="Primary navigation">
            {navItems.map(({ page, label, Icon }) => (
              <a
                key={page}
                href={"#" + page}
                aria-current={activePage === page ? "page" : undefined}
              >
                <Icon size={20} />
                {label}
              </a>
            ))}
          </nav>
          <label className="profile">
            <img src={poster(book.active === "one" ? "rocr" : "cato")} alt="" />
            <b>{stats.profile.name}</b>
            <ChevronDown size={16} />
            <select
              aria-label="Active ranger"
              value={book.active}
              disabled={route.page === "record" || blocked}
              onChange={(e) => commit({ ...book, active: e.target.value })}
            >
              {book.profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>
      {blocked && (
        <p className="notice" role="alert">
          Unable to read this passport. Saving is paused to protect it. Restore a valid backup in
          Settings.
        </p>
      )}
      {error && (
        <div className="notice" role="alert">
          {error} <button onClick={() => setError("")}>Dismiss</button>
        </div>
      )}
      <main className="wrap" id="main-content" tabIndex={-1}>
        {children}
      </main>
      <footer>
        Every badge has a story.
        <small>
          An independent family adventure journal. Not affiliated with the National Park Service.
        </small>
        <small>
          <a href={assetUrl("NOTICE.txt")} target="_blank" rel="noreferrer">
            Credits and licenses
          </a>
        </small>
      </footer>
    </>
  );
}
