import { useEffect, useRef, useState } from "react";
import { Celebration } from "./components/Celebration";
import { Layout } from "./components/Layout";
import { AdventureDetailPage } from "./pages/AdventureDetailPage";
import { AdventuresPage, initialBrowse } from "./pages/AdventuresPage";
import { CertificatePage } from "./pages/CertificatePage";
import { CollectionPage } from "./pages/CollectionPage";
import { HomePage } from "./pages/HomePage";
import { JournalPage } from "./pages/JournalPage";
import { RecordPage } from "./pages/RecordPage";
import { SettingsPage } from "./pages/SettingsPage";
import { parseHash } from "./lib/router";

import { adventures } from "./data/catalog";

function shuffledParks() {
  const deck = [...adventures];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export default function App() {
  const [deck] = useState(shuffledParks);
  const [index, advance] = useState(0);
  const [browse, update] = useState(initialBrowse);
  const catalogScroll = useRef(0);
  const [route, setRoute] = useState(() => parseHash(window.location.hash));

  useEffect(() => {
    if (!window.location.hash) window.history.replaceState(null, "", "#home");
    const onHashChange = (event: HashChangeEvent) => {
      const from = parseHash(new URL(event.oldURL).hash);
      const next = parseHash(window.location.hash);
      if (from.page === "adventures") catalogScroll.current = window.scrollY;
      if (next.page === "adventures" && from.page !== "adventure") {
        catalogScroll.current = 0;
        update(initialBrowse);
      }
      if (next.page === "home" && from.page !== "home") advance((i) => i + 1);
      setRoute(next);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    const scrollReset = window.setTimeout(
      () =>
        window.scrollTo({
          top: route.page === "adventures" ? catalogScroll.current : 0,
          left: 0,
          behavior: "instant",
        }),
      0,
    );
    return () => window.clearTimeout(scrollReset);
  }, [route]);

  let page;
  switch (route.page) {
    case "home":
      page = (
        <HomePage
          park={deck[index % deck.length]}
          shuffle={deck.length > 1 ? () => advance((i) => i + 1) : undefined}
        />
      );
      break;
    case "collection":
      page = <CollectionPage key={String(route.official)} official={route.official} />;
      break;
    case "certificate":
      page = <CertificatePage />;
      break;
    case "journal":
      page = <JournalPage />;
      break;
    case "settings":
      page = <SettingsPage />;
      break;
    case "adventure":
      page = <AdventureDetailPage key={route.slug} slug={route.slug} />;
      break;
    case "record":
      page = <RecordPage key={route.slug} slug={route.slug} />;
      break;
    default:
      page = <AdventuresPage browse={browse} update={update} />;
  }

  return (
    <Layout route={route}>
      {page}
      <Celebration />
    </Layout>
  );
}
