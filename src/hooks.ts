import { useEffect, useState } from "preact/hooks";
import { getState, subscribe, type AppState } from "./store";
import { now } from "./time";

/** Re-render whenever the store changes. */
export function useStore(): AppState {
  const [, force] = useState(0);
  useEffect(() => subscribe(() => force((n) => n + 1)), []);
  return getState();
}

/** Current time (verified clock), ticking every `ms`. */
export function useNow(ms = 1000): number {
  const [t, setT] = useState(() => now().getTime());
  useEffect(() => {
    const id = setInterval(() => setT(now().getTime()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return t;
}
