// Single source of "now" for all unlock and scoring logic.
import { CONFIG } from "./config";

const MAX_SKEW_MS = 5 * 60 * 1000;
const HOUR = 3600 * 1000;

let offsetMs = 0;
let fakeClock: (() => number) | null = null;
const listeners = new Set<(skewed: boolean) => void>();

export function now(): Date {
  const device = fakeClock ? fakeClock() : Date.now();
  return new Date(device + offsetMs);
}

/** Tests only: inject a fake device clock. Pass null to restore. */
export function setDeviceClock(fn: (() => number) | null): void {
  fakeClock = fn;
  offsetMs = 0;
}

/** Offset to apply to the device clock: server time wins when skew exceeds 5 minutes. */
export function chooseOffset(deviceMs: number, serverMs: number): number {
  const diff = serverMs - deviceMs;
  return Math.abs(diff) > MAX_SKEW_MS ? diff : 0;
}

export function onSkewChange(fn: (skewed: boolean) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** HEAD the app's own origin and read the Date header. Failure falls back silently to the device clock. */
export async function checkServerTime(fetchFn: typeof fetch = fetch, url = "./"): Promise<boolean> {
  try {
    const device = fakeClock ? fakeClock() : Date.now();
    const res = await fetchFn(url, { method: "HEAD", cache: "no-store" });
    const header = res.headers.get("Date");
    if (!header) return false;
    const server = Date.parse(header);
    if (Number.isNaN(server)) return false;
    offsetMs = chooseOffset(device, server);
    const skewed = offsetMs !== 0;
    listeners.forEach((l) => l(skewed));
    return skewed;
  } catch {
    return false;
  }
}

export function startTimeChecks(): void {
  void checkServerTime();
  setInterval(() => void checkServerTime(), 10 * 60 * 1000);
}

/** Lagos calendar parts for a timestamp. */
export function lagosParts(ms: number): { hour: number; dateKey: string } {
  const d = new Date(ms + CONFIG.timezoneOffsetHours * HOUR);
  return { hour: d.getUTCHours(), dateKey: d.toISOString().slice(0, 10) };
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(total / 86400);
  const h = String(Math.floor((total % 86400) / 3600)).padStart(2, "0");
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return days > 0 ? `${days}d ${h}:${m}:${s}` : `${h}:${m}:${s}`;
}
