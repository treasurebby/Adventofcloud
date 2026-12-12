// Personal stats for the profile page, from local progress only.
import type { DayProgress } from "./store";

type Days = Record<number, DayProgress | undefined>;

export interface ProfileStats {
  passed: number;
  onTime: number;
  late: number;
  bestStreak: number;
  hintsUsed: number;
  /** Average best puzzle score over passed days, 0 when none. */
  averagePercent: number;
  firstTryPasses: number;
  labTrackA: number;
}

export function profileStats(days: Days): ProfileStats {
  const all = Object.values(days).filter((d): d is DayProgress => !!d);
  const passes = all.filter((d) => d.pass);
  return {
    passed: passes.length,
    onTime: passes.filter((d) => d.pass?.onTime).length,
    late: passes.filter((d) => !d.pass?.onTime).length,
    bestStreak: passes.reduce((m, d) => Math.max(m, d.pass?.streak ?? 0), 0),
    hintsUsed: all.reduce((s, d) => s + (d.hintsTotal ?? 0), 0),
    averagePercent: passes.length ? Math.round(passes.reduce((s, d) => s + d.bestPercent, 0) / passes.length) : 0,
    firstTryPasses: passes.filter((d) => d.pass?.attempt === 1).length,
    labTrackA: passes.filter((d) => d.pass?.track === "A").length,
  };
}
