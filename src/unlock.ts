// Who can open which room, and when (brief 5.4).
import { CONFIG, dayConfig } from "./config";
import type { DayProgress } from "./store";

export type DayStatus = "locked-date" | "locked-prev" | "available" | "in-progress" | "passed";

export interface Availability {
  status: DayStatus;
  /** For locked-date: when it opens. */
  unlocksAt?: number;
  /** Day 12 after closesAt: viewable, nothing scores. */
  readOnly: boolean;
}

export function isReadOnly(day: number, nowMs: number): boolean {
  const closes = dayConfig(day)?.closesAt;
  return !!closes && nowMs > Date.parse(closes);
}

export function availability(
  day: number,
  days: Record<number, DayProgress | undefined>,
  nowMs: number,
  admin: boolean,
): Availability {
  const cfg = dayConfig(day);
  const progress = days[day];
  const readOnly = isReadOnly(day, nowMs);
  if (!cfg) return { status: "locked-date", readOnly };
  if (progress?.pass) return { status: "passed", readOnly };
  if (!admin) {
    const unlock = Date.parse(cfg.unlockAt);
    if (day > 1 && !days[day - 1]?.pass) return { status: "locked-prev", unlocksAt: unlock, readOnly };
    if (nowMs < unlock) return { status: "locked-date", unlocksAt: unlock, readOnly };
  }
  const started = !!progress && (progress.visited.length > 1 || Object.keys(progress.attemptState).length > 0);
  return { status: started ? "in-progress" : "available", readOnly };
}

/** The next day whose unlock time is still in the future. */
export function nextUnlock(nowMs: number): { day: number; at: number } | undefined {
  for (const d of CONFIG.days) {
    const at = Date.parse(d.unlockAt);
    if (at > nowMs) return { day: d.day, at };
  }
  return undefined;
}
