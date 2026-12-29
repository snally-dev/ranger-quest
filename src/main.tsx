import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { RecordsProvider } from "./context/RecordsContext";
import { checkOfflineCache } from "./lib/offline";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/nunito-sans";
import "./styles/maps.css";
import "./style.css";
import "./styles/pages.css";
import "./styles/forms.css";
import "./styles/responsive.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RecordsProvider>
      <App />
    </RecordsProvider>
  </StrictMode>,
);

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  const scope = new URL(import.meta.env.BASE_URL, location.href).href;
  function repair() {
    const worker = navigator.serviceWorker.controller;
    if (worker?.scriptURL === scope + "sw.js") void checkOfflineCache(worker);
  }
  window.addEventListener("online", repair);
  window.addEventListener("load", () => {
    repair();
    void navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`, {
        scope: import.meta.env.BASE_URL,
        updateViaCache: "none",
      })
      .catch((error: unknown) => console.warn("Offline setup could not finish.", error));
  });
}
