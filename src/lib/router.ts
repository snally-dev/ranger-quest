export type Route =
  | { page: "adventures" }
  | { page: "home" }
  | { page: "collection"; official: boolean }
  | { page: "journal" }
  | { page: "settings" }
  | { page: "certificate" }
  | { page: "adventure"; slug: string }
  | { page: "record"; slug: string };

export function parseHash(hash: string): Route {
  const path = hash.replace(/^#\/?/, "").split("?")[0];
  const [first, second] = path.split("/");
  if (first === "adventures") return { page: "adventures" };
  if (first === "collection") return { page: "collection", official: second === "official" };
  if (first === "certificate") return { page: "certificate" };
  if (first === "journal") return { page: "journal" };
  if (first === "settings") return { page: "settings" };
  if (first === "adventure" && second) return { page: "adventure", slug: second };
  if (first === "record" && second) return { page: "record", slug: second };
  return { page: "home" };
}
