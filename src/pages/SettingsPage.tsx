import { OfflineStatus } from "../components/OfflineStatus";
import { useState } from "react";
import { Download } from "lucide-react";
import { useRecords } from "../context/RecordsContext";
import { adventures } from "../data/catalog";
import { exportLatest, parseBackup, type Book } from "../lib/storage";
function download(text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "ranger-quest-passport.backup.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
export function SettingsPage() {
  const { book, stats, commit, blocked, raw } = useRecords();
  const [backup, stage] = useState<Book>();
  const [message, say] = useState("");
  const [exportMessage, reportExport] = useState("");
  const [saved, mark] = useState(false);
  function exportPassport() {
    try {
      const latest = exportLatest(raw);
      download(latest.text);
      reportExport(
        latest.changed
          ? "This backup includes changes from another window. Reopen this window before editing."
          : "",
      );
    } catch {
      reportExport(
        "Backup failed. Check browser storage and keep this window open to copy your notes.",
      );
    }
  }
  return (
    <div className="record-page">
      <div className="eyebrow">Your device</div>
      <h1>Settings</h1>
      <form
        className="paper-card panel"
        key={JSON.stringify(book)}
        onChange={() => mark(false)}
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const name = (form.get("nickname") as string).trim() || "Junior Ranger";
          const profile = { ...book.profile, name };
          const distances = { ...book.distances };
          for (const a of adventures) {
            const val = form.get(a.id);
            if (val) distances[a.id] = Number(val);
            else delete distances[a.id];
          }
          mark(commit({ ...book, profile, distances }));
        }}
      >
        <h2>My passport</h2>
        <label>
          Ranger name (optional)
          <input
            name="nickname"
            maxLength={40}
            placeholder="Junior Ranger"
            autoComplete="off"
            defaultValue={stats.profile.name === "Junior Ranger" ? "" : stats.profile.name}
          />
        </label>
        <p>
          A nickname appears on your passport and certificate. Leave it blank to use Junior Ranger.
        </p>
        <details>
          <summary>Distance from home</summary>
          <p>
            Enter your own approximate miles to use the distance filter. No address or location
            access needed.
          </p>
          <div className="memory-fields">
            {adventures.map((a) => (
              <label key={a.id}>
                {a.name}
                <input
                  name={a.id}
                  type="number"
                  min="0"
                  step="any"
                  placeholder="Miles"
                  defaultValue={book.distances[a.id]}
                />
              </label>
            ))}
          </div>
        </details>
        <button disabled={blocked} className="button">
          Save settings
        </button>{" "}
        {saved && <span role="status">Saved</span>}
      </form>
      <section className="paper-card panel">
        <h2>Back up your passport</h2>
        <p>
          Everything stays in this browser. Clearing website data, removing the app or running low
          on space can erase your passport. Keep regular backups in a private place. The file
          includes the journal and private notes in plain text.
        </p>
        {blocked ? (
          raw && <button onClick={() => download(raw)}>Download unreadable data</button>
        ) : (
          <button className="button" onClick={exportPassport}>
            <Download /> Export JSON
          </button>
        )}
        {exportMessage && <p role="alert">{exportMessage}</p>}
        <h3>Restore a backup</h3>
        <input
          aria-label="Choose JSON backup"
          type="file"
          accept=".json,application/json"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            stage(undefined);
            say("");
            e.target.value = "";
            if (file)
              try {
                stage(parseBackup(JSON.parse(await file.text())));
              } catch {
                say("Invalid or incompatible Ranger Quest backup. Nothing was changed.");
              }
          }}
        />
        {backup && (
          <>
            <p>
              Replace the passport with this backup ({backup.visits.length} journal entries)? Export
              first to keep your current copy.
            </p>
            <div className="row">
              <button
                className="button"
                onClick={() => {
                  if (commit(backup, true)) {
                    reportExport("");
                    stage(undefined);
                    say("Passport restored.");
                    mark(false);
                  }
                }}
              >
                Replace passport
              </button>
              <button onClick={() => stage(undefined)}>Cancel</button>
            </div>
          </>
        )}
        <p role="status">{message}</p>
      </section>
      <section className="paper-card panel">
        <h2>Take it offline</h2>
        <OfflineStatus />
        <p>
          On iPad or iPhone, tap Share in Safari, then Add to Home Screen. Keep Open as Web App
          enabled if shown. Launch from the new icon while online and wait here for “Ready offline”
          before leaving Wi-Fi. Park websites need internet access. Export and restore if your
          installed app has a separate journal.
        </p>
        <p>
          Names and notes are visible to anyone with access to this browser. No accounts or
          tracking.
        </p>
      </section>
    </div>
  );
}
