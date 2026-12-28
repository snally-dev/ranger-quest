import { useEffect, useState } from "react";

export function OfflineStatus() {
  const [message, setMessage] = useState("Checking offline storage…");
  useEffect(() => {
    if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
    let cancelled = false;
    const scope = new URL(import.meta.env.BASE_URL, window.location.href).href;
    async function refresh() {
      try {
        const registration = await navigator.serviceWorker.getRegistration(scope);
        if (cancelled) return;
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
          setMessage("Ready offline. This guide and your journal work without a connection.");
        } else {
          setMessage("Preparing the field guide for offline use…");
        }
      } catch {
        if (!cancelled) setMessage("Unable to check offline storage. Check browser permissions.");
      }
    }
    void refresh();
    const timer = window.setInterval(() => void refresh(), 2500);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);
  if (!import.meta.env.PROD) return <p>Offline support is available in the production build.</p>;
  if (!("serviceWorker" in navigator))
    return <p>Offline support is unavailable in this browser.</p>;
  return (
    <p role="status">
      <strong>{message}</strong>
    </p>
  );
}
