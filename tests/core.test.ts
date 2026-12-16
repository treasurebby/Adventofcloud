import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { dayConfig } from "../src/config";
import {
  dayPoints, isOnTime, isPass, keepBest, nextStreak, puzzleAward, scorePercent, streakMultiplier,
} from "../src/scoring";
import { availability, isReadOnly } from "../src/unlock";
import { chooseOffset, checkServerTime, now, setDeviceClock } from "../src/time";
import { attemptSeed, seededShuffle } from "../src/shuffle";
import { emptyDay, type DayProgress } from "../src/store";

const at = (iso: string) => Date.parse(iso);
const passedDay = (passAt: string, streak = 1, onTime = true): DayProgress => ({
  ...emptyDay(),
  pass: { at: passAt, streak, onTime, attempt: 1, percent: 100, hintsUsed: 0, track: "A" },
});

describe("1. date lock", () => {
  it("Day 2 is locked on 20 Dec even if Day 1 is passed, and opens at 21 Dec 00:00 Lagos", () => {
    const days = { 1: passedDay("2026-12-20T10:00:00+01:00") };
    expect(availability(2, days, at("2026-12-20T23:59:59+01:00"), false).status).toBe("locked-date");
    expect(availability(2, days, at("2026-12-21T00:00:00+01:00"), false).status).toBe("available");
  });
});

describe("2. prerequisite lock", () => {
  it("Day 3 stays locked on 22 Dec if Day 2 was never passed", () => {
    const days = { 1: passedDay("2026-12-20T10:00:00+01:00") };
    expect(availability(3, days, at("2026-12-22T12:00:00+01:00"), false).status).toBe("locked-prev");
  });
});

describe("3. streaks", () => {
  it("on-time passes on 14, 15, 16 give streak 3 and multiplier 1.2", () => {
    let streak = 0;
    for (const [day, iso] of [[1, "2026-12-20T20:00:00+01:00"], [2, "2026-12-21T09:00:00+01:00"], [3, "2026-12-22T23:59:00+01:00"]] as const) {
      streak = nextStreak(streak, isOnTime(dayConfig(day)!, at(iso)));
    }
    expect(streak).toBe(3);
    expect(streakMultiplier(streak)).toBeCloseTo(1.2);
  });
  it("passing Day 2 on the 16th resets the streak, and the next on-time day starts again at 1", () => {
    const s1 = nextStreak(0, isOnTime(dayConfig(1)!, at("2026-12-20T20:00:00+01:00")));
    const s2 = nextStreak(s1, isOnTime(dayConfig(2)!, at("2026-12-22T00:30:00+01:00")));
    expect(s2).toBe(0);
    expect(nextStreak(s2, isOnTime(dayConfig(3)!, at("2026-12-22T22:00:00+01:00")))).toBe(1);
  });
  it("multiplier never drops below 1 and caps at 1.5", () => {
    expect(streakMultiplier(0)).toBe(1);
    expect(streakMultiplier(1)).toBe(1);
    expect(streakMultiplier(12)).toBeCloseTo(1.5);
  });
  it("late days earn no bonus; on-time streak days earn more", () => {
    const base = { day: 2, bestPuzzlePoints: 100, labAccepted: 3 };
    expect(dayPoints({ ...base, streak: 0, onTime: false })).toBe(130);
    expect(dayPoints({ ...base, streak: 2, onTime: true })).toBe(143 + 25);
  });
});

describe("4. pass rule", () => {
  it("needs 70% and 2 of 3 lab items; 69% fails", () => {
    expect(isPass(70, 2)).toBe(true);
    expect(isPass(69, 3)).toBe(false);
    expect(isPass(100, 1)).toBe(false);
    expect(scorePercent(69, 100)).toBe(69);
  });
});

describe("5. no point farming", () => {
  it("only the best result per puzzle counts", () => {
    let best = keepBest(undefined, puzzleAward(10, { firstTry: false, hintsUsed: 0 }));
    best = keepBest(best, puzzleAward(10, { firstTry: false, hintsUsed: 0 }));
    expect(best).toBe(5);
    expect(keepBest(10, 5)).toBe(10);
  });
});

describe("6. hint floor", () => {
  it("a hint never takes a puzzle below 0", () => {
    expect(puzzleAward(4, { firstTry: false, hintsUsed: 1 })).toBe(0);
    expect(puzzleAward(10, { firstTry: true, hintsUsed: 1 })).toBe(7);
    expect(puzzleAward(10, { firstTry: false, hintsUsed: 1 })).toBe(2);
  });
});

describe("8. seeded shuffle", () => {
  const items = Array.from({ length: 10 }, (_, i) => i);
  it("same seed, same order; different attempts, different orders", () => {
    expect(seededShuffle(items, attemptSeed("p1", 1, 1))).toEqual(seededShuffle(items, attemptSeed("p1", 1, 1)));
    expect(seededShuffle(items, attemptSeed("p1", 1, 1))).not.toEqual(seededShuffle(items, attemptSeed("p1", 1, 2)));
    expect([...seededShuffle(items, "x")].sort((a, b) => a - b)).toEqual(items);
  });
});

describe("9. Day 12 closes", () => {
  it("is read-only after closesAt", () => {
    expect(isReadOnly(12, at("2027-01-03T23:59:59+01:00"))).toBe(false);
    expect(isReadOnly(12, at("2027-01-04T00:00:00+01:00"))).toBe(true);
    expect(availability(12, {}, at("2027-01-04T09:00:00+01:00"), true).readOnly).toBe(true);
  });
  it("uses closesAt as the on-time boundary", () => {
    expect(isOnTime(dayConfig(12)!, at("2027-01-02T12:00:00+01:00"))).toBe(true);
  });
});

describe("10. time source", () => {
  afterEach(() => setDeviceClock(null));
  it("prefers server time when the device is off by more than 5 minutes", () => {
    expect(chooseOffset(0, 4 * 60_000)).toBe(0);
    expect(chooseOffset(0, 6 * 60_000)).toBe(6 * 60_000);
  });
  it("applies the server Date header to now()", async () => {
    const device = at("2026-12-20T10:00:00+01:00");
    setDeviceClock(() => device);
    const server = new Date(device + 3600_000).toUTCString();
    const fakeFetch = (async () => new Response(null, { headers: { Date: server } })) as typeof fetch;
    expect(await checkServerTime(fakeFetch)).toBe(true);
    expect(Math.abs(now().getTime() - (device + 3600_000))).toBeLessThan(1000);
  });
  it("falls back to the device clock when the request fails", async () => {
    setDeviceClock(() => 1000);
    const failing = (async () => { throw new Error("offline"); }) as typeof fetch;
    expect(await checkServerTime(failing)).toBe(false);
    expect(now().getTime()).toBe(1000);
  });
});

describe("admin unlock bypass", () => {
  beforeEach(() => setDeviceClock(null));
  it("admin sees future days as available", () => {
    expect(availability(5, {}, at("2026-12-01T00:00:00+01:00"), true).status).toBe("available");
  });
});
