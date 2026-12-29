import { useEffect, useState } from "react";
import { checkOfflineCache } from "../lib/offline";

const incomplete = "Offline guide incomplete. Connect to Wi-Fi and check again before you leave.";

export function OfflineStatus() {
  const [message, setMessage] = useState("Checking offline storage…");
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
    let cancelled = false;
    let timer: number;
    let generation = 0;
    const scope = new URL(import.meta.env.BASE_URL, window.location.href).href;
    async function refresh() {
      window.clearTimeout(timer);
      const current = ++generation;
      let delay = 2500;
      try {
        const registration = await navigator.serviceWorker.getRegistration(scope);
        if (cancelled || current !== generation) return;
        if (!registration || registration.scope !== scope) {
          setMessage("Offline setup is incomplete. Open the app online to try again.");
        } else if (registration.installing) {
          setMessage(
            "Downloading the field guide. Keep this window open until the download finishes.",
          );
        } else if (registration.waiting) {
          setMessage(
            "Update ready. Save your entries, then close all Ranger Quest windows and reopen to use it.",
          );
        } else if (registration.active?.state === "activated") {
          const ready = await checkOfflineCache(registration.active);
          if (cancelled || current !== generation) return;
          setMessage(
            ready
              ? "Ready offline. This guide and your journal work without a connection."
              : incomplete,
          );
          delay = 15000;
        } else {
          setMessage("Preparing the field guide for offline use…");
        }
      } catch {
        if (!cancelled && current === generation)
          setMessage("Unable to check offline storage. Check browser permissions.");
      } finally {
        if (!cancelled && current === generation) timer = window.setTimeout(refresh, delay);
      }
    }
    function recheck() {
      setMessage("Checking offline storage…");
      void refresh();
    }
    void refresh();
    window.addEventListener("online", recheck);
    window.addEventListener("offline", recheck);
    window.addEventListener("focus", recheck);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener("online", recheck);
      window.removeEventListener("offline", recheck);
      window.removeEventListener("focus", recheck);
    };
  }, [attempt]);
  if (!import.meta.env.PROD) return <p>Offline support is available in the production build.</p>;
  if (!("serviceWorker" in navigator))
    return <p>Offline support is unavailable in this browser.</p>;
  return (
    <div role="status">
      <strong>{message}</strong>
      {message === incomplete && (
        <p>
          <button
            onClick={() => {
              setMessage("Checking offline storage…");
              retry(attempt + 1);
            }}
          >
            Check again
          </button>
        </p>
      )}
    </div>
  );
}
