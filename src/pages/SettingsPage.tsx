import { OfflineStatus } from "../components/OfflineStatus";
import { useRef, useState } from "react";
import { Download } from "lucide-react";
import { useRecords } from "../context/RecordsContext";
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
  const { commit, blocked, raw } = useRecords();
  const [backup, stage] = useState<{ fileName: string; book: Book }>();
  const selection = useRef(0);
  const [message, say] = useState("");
  const [exportMessage, reportExport] = useState("");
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
      <section className="paper-card panel">
        <h2>Back up your passport</h2>
        <p>
          Your journal lives in this browser. Clearing site data or running low on space can erase
          it. Keep backups private. They include your notes in plain text.
        </p>
        {blocked ? (
          raw && <button onClick={() => download(raw)}>Download unreadable data</button>
        ) : (
          <button className="button" onClick={exportPassport}>
            <Download /> Export JSON
          </button>
        )}
        {exportMessage && <p role="alert">{exportMessage}</p>}
        <details open={blocked || undefined}>
          <summary>Restore a backup</summary>
          <input
            aria-label="Choose JSON backup"
            type="file"
            accept=".json,application/json"
            onChange={async (e) => {
              const request = ++selection.current;
              const file = e.target.files?.[0];
              stage(undefined);
              say("");
              e.target.value = "";
              if (file)
                try {
                  const data = await file.text();
                  if (selection.current !== request) return;
                  stage({ fileName: file.name, book: parseBackup(JSON.parse(data)) });
                } catch {
                  if (selection.current !== request) return;
                  say("Invalid or incompatible Ranger Quest backup. Nothing was changed.");
                }
            }}
          />
          {backup && (
            <>
              <p>
                Replace the passport with <strong>{backup.fileName}</strong> (
                {backup.book.visits.length}{" "}
                {backup.book.visits.length === 1 ? "journal entry" : "journal entries"})? Export
                first to keep your current copy.
              </p>
              <div className="row">
                <button
                  className="button"
                  onClick={() => {
                    if (commit(backup.book, true)) {
                      reportExport("");
                      stage(undefined);
                      say("Passport restored.");
                    }
                  }}
                >
                  Replace passport
                </button>
                <button onClick={() => stage(undefined)}>Cancel</button>
              </div>
            </>
          )}
        </details>
        <p role="status">{message}</p>
      </section>
      <section className="paper-card panel">
        <h2>Take it offline</h2>
        <OfflineStatus />
        <details>
          <summary>Install on iPad or iPhone</summary>
          <p>
            In Safari, tap Share, then Add to Home Screen. Keep Open as Web App enabled if shown.
            Open the new icon online and check here for “Ready offline” before leaving Wi-Fi. Park
            websites need internet access.
          </p>
          <p>If the app opens with an empty journal, export from Safari and restore here.</p>
        </details>
      </section>
    </div>
  );
}
