import { describe, expect, it } from "vitest";
import { parseHash } from "../src/router";
import { profileStats } from "../src/stats";
import { emptyDay, type DayProgress } from "../src/store";

const passed = (p: Partial<NonNullable<DayProgress["pass"]>>, extra: Partial<DayProgress> = {}): DayProgress => ({
  ...emptyDay(),
  bestPercent: p.percent ?? 80,
  ...extra,
  pass: { at: "2026-12-20T10:00:00Z", streak: 1, onTime: true, attempt: 1, percent: 80, hintsUsed: 0, track: "A", ...p },
});

describe("profile", () => {
  it("has its own page", () => {
    expect(parseHash("#/profile")).toEqual({ name: "profile" });
  });
  it("is empty for a new learner", () => {
    expect(profileStats({})).toEqual({ passed: 0, onTime: 0, late: 0, bestStreak: 0, hintsUsed: 0, averagePercent: 0, firstTryPasses: 0, labTrackA: 0 });
  });
  it("counts passes, lateness, best streak, hints and tracks", () => {
    const s = profileStats({
      1: passed({ streak: 1, percent: 100 }, { hintsTotal: 1 }),
      2: passed({ streak: 2, percent: 70, attempt: 2, track: "B" }),
      3: passed({ streak: 1, percent: 85, onTime: false }, { hintsTotal: 2 }),
      4: { ...emptyDay(), hintsTotal: 3 },
    });
    expect(s).toEqual({ passed: 3, onTime: 2, late: 1, bestStreak: 2, hintsUsed: 6, averagePercent: 85, firstTryPasses: 2, labTrackA: 2 });
  });
});
