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
  const [state, setState] = useState(() => existing ?? newVisit(a?.id ?? "missing"));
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
    const entry = state;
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
      <div className="editor-actions">
        <a className="back-link" href={existing ? "#journal" : "#adventure/" + a.id}>
          <ArrowLeft /> Back
        </a>
        <button className="button" form="visit-editor" type="submit">
          <Save /> Save entry
        </button>
      </div>
      <header className="record-heading">
        <img src={poster(a.art)} alt="" />
        <div>
          <span className="eyebrow">{existing ? "Edit entry" : "New journal entry"}</span>
          <h1>{a.name}</h1>
          <p>Save the visit now or add a story. Every field is optional.</p>
        </div>
      </header>
      <form
        id="visit-editor"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <JournalSection
          number="01"
          title="About my adventure"
          subtitle="Who came along? How far did you explore?"
        >
          <div className="field-grid field-grid--three">
            <label>
              <span>Family and friends</span>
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
        <JournalSection
          number="03"
          title="My story"
          subtitle="A few words can bring it all back. Write it your way, with your dad, mom, or whoever came along."
        >
          <div className="memory-fields">
            {(Object.keys(prompts) as Array<keyof typeof prompts>).map((key) => (
              <label key={key}>
                <span>{prompts[key]}</span>
                <textarea
                  rows={3}
                  value={state[key]}
                  placeholder={key === "question" ? a.rideQuestion : undefined}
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
          subtitle="Check only awards actually received. You can link a keepsake to several visits. Each award counts once."
        >
          <AwardPicker
            items={a.items}
            claims={state.awards}
            change={(v) => setField("awards", v)}
            owned={owned}
          />
          <p>Already had an award before this quest? Mark it in Collection.</p>
        </JournalSection>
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
