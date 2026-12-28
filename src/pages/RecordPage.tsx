import { ArrowLeft, Check, Save, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { useRecords } from "../context/RecordsContext";
import { findAdventure, poster } from "../data/catalog";
import { newVisit, type Visit } from "../lib/storage";
import { feelingOptions, weatherOptions } from "../lib/labels";
import { AwardPicker } from "../components/Awards";
import { Missing } from "./AdventureDetailPage";
export const prompts = {
  memory: "My favorite memory",
  learned: "Something new I learned",
  discovery: "My favorite discovery",
  question: "A question I still have",
  ranger: "My ranger conversation",
  notes: "Private notes",
};
export function RecordPage({ slug }: { slug: string }) {
  const { book, commit } = useRecords();
  const existing = book.visits.find((v) => v.id === slug);
  const a = findAdventure(existing?.adventure ?? slug);
  const [state, setState] = useState(() => existing ?? newVisit(a?.id ?? "missing", book.active));
  const [dirty, mark] = useState(false);
  useEffect(() => {
    if (!dirty) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    function leaving(e: HashChangeEvent) {
      if (!confirm("Leave without saving this journal entry?")) {
        e.stopImmediatePropagation();
        history.replaceState(null, "", e.oldURL);
      }
    }
    window.addEventListener("hashchange", leaving, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      window.removeEventListener("hashchange", leaving, true);
    };
  }, [dirty]);
  if (!a) return <Missing />;
  function setField<K extends keyof Visit>(key: K, value: Visit[K]) {
    setState((v) => ({ ...v, [key]: value }));
    mark(true);
  }
  function toggle<T>(values: T[], x: T) {
    return values.includes(x) ? values.filter((t) => t !== x) : [...values, x];
  }
  const others = book.visits.filter((v) => v.id !== state.id);
  const owned = [...book.previous, ...others.flatMap((v) => v.awards)];
  const save = () => {
    if (!state.children.length) return;
    const entry = {
      ...state,
      awards: state.awards.filter((c) => state.children.includes(c.child)),
    };
    const visits = existing
      ? book.visits.map((v) => (v.id === entry.id ? entry : v))
      : [entry, ...others];
    if (commit({ ...book, visits })) {
      mark(false);
      window.location.hash = "journal";
    }
  };
  return (
    <div className="record-page">
      <a className="back-link" href={existing ? "#journal" : "#adventure/" + a.id}>
        <ArrowLeft /> Back
      </a>
      <header className="record-heading">
        <img src={poster(a.art)} alt="" />
        <div>
          <span className="eyebrow">{existing ? "Edit entry" : "New journal entry"}</span>
          <h1>{a.name}</h1>
          <p>Just pick who came. Everything else is optional.</p>
        </div>
      </header>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <JournalSection
          number="01"
          title="Who came along?"
          subtitle="One shared story for everyone who joined."
        >
          <div className="chips">
            {book.profiles.map((p) => (
              <button
                type="button"
                key={p.id}
                aria-pressed={state.children.includes(p.id)}
                onClick={() => setField("children", toggle(state.children, p.id))}
              >
                {p.name}
              </button>
            ))}
          </div>
          {!state.children.length && <p role="alert">Choose at least one ranger.</p>}
          {state.awards.some((c) => !state.children.includes(c.child)) && (
            <p role="alert">Saving will unlink this visit’s awards for any ranger you removed.</p>
          )}
          <div className="field-grid field-grid--three">
            <label>
              <span>Other family members</span>
              <input value={state.family} onChange={(e) => setField("family", e.target.value)} />
            </label>
            {(["miles", "minutes"] as const).map((key) => (
              <label key={key}>
                <span>{key === "miles" ? "Miles walked" : "Hiking minutes"}</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step={key === "miles" ? "any" : 1}
                  value={state[key] ?? ""}
                  onChange={(e) =>
                    setField(key, e.target.value === "" ? undefined : Number(e.target.value))
                  }
                />
              </label>
            ))}
          </div>
        </JournalSection>
        <JournalSection
          number="02"
          title="How did it feel?"
          subtitle="You can pick as many as you like."
        >
          <div className="choice-grid choice-grid--six">
            {feelingOptions.map((o) => (
              <ChoiceButton
                key={o.value}
                {...o}
                selected={state.feelings.includes(o.value)}
                onClick={() => setField("feelings", toggle(state.feelings, o.value))}
              />
            ))}
          </div>
          <h3>Weather</h3>
          <div className="choice-grid choice-grid--six">
            {weatherOptions.map((o) => (
              <ChoiceButton
                key={o.value}
                {...o}
                selected={state.weather.includes(o.value)}
                onClick={() => setField("weather", toggle(state.weather, o.value))}
              />
            ))}
          </div>
          <fieldset className="rating-field">
            <legend>My rating</legend>
            <div className="star-row">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-label={n + " stars"}
                  aria-pressed={state.rating === n}
                  className={n <= (state.rating ?? 0) ? "is-selected" : ""}
                  onClick={() => setField("rating", state.rating === n ? undefined : n)}
                >
                  <Star />
                </button>
              ))}
            </div>
          </fieldset>
        </JournalSection>
        <JournalSection number="03" title="My story" subtitle="A few words can bring it all back.">
          <div className="memory-fields">
            {(Object.keys(prompts) as Array<keyof typeof prompts>).map((key) => (
              <label key={key}>
                <span>{prompts[key]}</span>
                <textarea
                  rows={3}
                  value={state[key]}
                  onChange={(e) => setField(key, e.target.value)}
                />
              </label>
            ))}
          </div>
        </JournalSection>
        <JournalSection number="04" title="Discovery missions" subtitle="Which ones did you try?">
          <div className="toggle-list">
            {Object.entries(a.missions).map(([key, label]) => (
              <Toggle
                key={key}
                checked={state.missions.includes(key)}
                label={label}
                icon="🔎"
                onChange={() => setField("missions", toggle(state.missions, key))}
              />
            ))}
            <Toggle
              checked={state.care}
              label="I helped care for the park, like packing out litter."
              icon="🌱"
              onChange={(x) => setField("care", x)}
            />
          </div>
        </JournalSection>
        <JournalSection
          number="05"
          title="Official collectibles"
          subtitle="Check only awards actually received. You can link a keepsake to several visits. It counts once per ranger."
        >
          {book.profiles
            .filter((p) => state.children.includes(p.id))
            .map((p) => (
              <div key={p.id}>
                <h3>{p.name}</h3>
                <AwardPicker
                  items={a.items}
                  child={p.id}
                  claims={state.awards}
                  change={(v) => setField("awards", v)}
                  owned={owned}
                />
              </div>
            ))}
          <p>Already had an award before this quest? Mark it in Collection.</p>
        </JournalSection>
        <div className="save">
          <button className="button" disabled={!state.children.length}>
            <Save /> Save entry
          </button>
        </div>
      </form>
    </div>
  );
}
function JournalSection({
  number,
  title,
  subtitle,
  children,
}: {
  number: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section className="journal-section">
      <header>
        <span>{number}</span>
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
      </header>
      {children}
    </section>
  );
}

function ChoiceButton({
  selected,
  emoji,
  label,
  onClick,
}: {
  selected: boolean;
  emoji: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      className={`choice-button ${selected ? "is-selected" : ""}`}
      type="button"
      onClick={onClick}
      aria-pressed={selected}
    >
      <span aria-hidden="true">{emoji}</span>
      <strong>{label}</strong>
      {selected && <Check className="choice-check" size={16} />}
    </button>
  );
}

function Toggle({
  checked,
  onChange,
  icon,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  icon: string;
  label: string;
}) {
  return (
    <label className={`achievement-toggle ${checked ? "is-selected" : ""}`}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="achievement-icon" aria-hidden="true">
        {icon}
      </span>
      <strong>{label}</strong>
      <span className="switch" aria-hidden="true">
        <i />
      </span>
    </label>
  );
}
