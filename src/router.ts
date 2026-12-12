// Tiny hash router.
import { useEffect, useState } from "preact/hooks";
import { CONFIG } from "./config";

export type Route =
  | { name: "home" }
  | { name: "register" }
  | { name: "day"; day: number; tab: string }
  | { name: "leaderboard" }
  | { name: "profile" }
  | { name: "admin" }
  | { name: "notfound" };

export function parseHash(hash: string, adminPath: string = CONFIG.adminPath): Route {
  const parts = hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  const [first, second, third] = parts;
  if (!first) return { name: "home" };
  if (first === "register") return { name: "register" };
  if (first === "leaderboard") return { name: "leaderboard" };
  if (first === "profile") return { name: "profile" };
  if (adminPath && first === adminPath) return { name: "admin" };
  if (first === "day" && second && /^\d+$/.test(second)) {
    const day = Number(second);
    if (day >= 1 && day <= 12) return { name: "day", day, tab: third ?? "story" };
  }
  return { name: "notfound" };
}

export function href(route: Route): string {
  switch (route.name) {
    case "home": return "#/";
    case "day": return `#/day/${route.day}/${route.tab}`;
    case "notfound": return "#/";
    case "admin": return `#/${CONFIG.adminPath}`;
    default: return `#/${route.name}`;
  }
}

export function navigate(route: Route): void {
  location.hash = href(route);
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(location.hash));
  useEffect(() => {
    const on = () => {
      setRoute(parseHash(location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}
