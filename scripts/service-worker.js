const PREFIX = "snally-ranger-quest-" + self.registration.scope + "-";
const CACHE_NAME = PREFIX + BUILD_ID;
const ROOT = new URL(self.registration.scope);
const SHELL = new URL("index.html", ROOT).href;
const ASSETS = new Map(
  Object.entries(BUILD_FILES).map(([path, integrity]) => [new URL(path, ROOT).href, integrity]),
);

// Keep repairs within this release, even while a newer worker waits to activate.
async function ensureOffline() {
  const cache = await caches.open(CACHE_NAME);
  const present = new Set((await cache.keys()).map((request) => request.url));
  const missing = [];
  for (const [url, integrity] of ASSETS) {
    if (!present.has(url)) missing.push(new Request(url, { cache: "reload", integrity }));
  }
  if (missing.length) await cache.addAll(missing);
}

let checking;
function checkCache() {
  checking ??= ensureOffline().finally(() => {
    checking = undefined;
  });
  return checking;
}

self.addEventListener("install", (event) => {
  event.waitUntil(checkCache());
});

self.addEventListener("message", (event) => {
  const port = event.ports[0];
  if (event.data !== "ranger-quest:check-cache" || !port) return;
  event.waitUntil(
    checkCache().then(
      () => port.postMessage(true),
      () => port.postMessage(false),
    ),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then(async (keys) => {
      await Promise.all(
        keys
          .filter((key) => key.startsWith(PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    }),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || !request.url.startsWith(ROOT.href)) return;

  const url = new URL(request.url);
  const isLaunch =
    request.mode === "navigate" &&
    (url.pathname === ROOT.pathname || url.pathname === new URL(SHELL).pathname);
  if (!isLaunch && !ASSETS.has(request.url)) return;

  // The build contains one static representation per URL. Module requests can
  // carry an Origin header that was absent during install (Vary: Origin).
  event.respondWith(
    caches
      .open(CACHE_NAME)
      .then(
        async (cache) =>
          (await cache.match(isLaunch ? SHELL : request.url, { ignoreVary: true })) ??
          fetch(request),
      ),
  );
});
