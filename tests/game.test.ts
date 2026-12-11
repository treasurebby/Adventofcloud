import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getContent } from "../src/content";
import type { Puzzle } from "../src/content/types";
import { answerPuzzle, retake, totals, updateLab } from "../src/game";
import { freshState, getDay, getState, resetStore } from "../src/store";
import { setDeviceClock } from "../src/time";

const DAY1 = Date.parse("2026-12-14T10:00:00+01:00");
const c1 = getContent(1)!;

function passDay1() {
  for (const p of c1.puzzles) answerPuzzle(1, p as Puzzle, true);
  updateLab(1, (l) => ({ ...l, track: "B", trackB: Object.fromEntries(c1.lab.trackB.questions.map((q) => [q.id, q.answerId])) }));
}

describe("game rules", () => {
  beforeEach(() => {
    resetStore(freshState());
    setDeviceClock(() => DAY1);
  });
  afterEach(() => setDeviceClock(null));

  it("passes Day 1 on time with streak 1 and queues one pass event", () => {
    passDay1();
    const d = getDay(1);
    expect(d.pass?.onTime).toBe(true);
    expect(d.pass?.streak).toBe(1);
    expect(totals(DAY1).totalPoints).toBeGreaterThan(0);
    expect(getState().syncQueue.filter((q) => q.fields.event === "pass").length).toBe(1);
  });

  it("retakes never raise points above the best result (scenario 5)", () => {
    const p = c1.puzzles.find((x) => x.type === "scenario")!;
    answerPuzzle(1, p, false);
    expect(answerPuzzle(1, p, true)).toBe(Math.floor(p.points / 2));
    retake(1);
    expect(answerPuzzle(1, p, true)).toBe(Math.floor(p.points / 2));
    expect(getDay(1).best[p.id]).toBe(Math.floor(p.points / 2));
  });

  it("69% on puzzles does not pass even with a full lab (scenario 4)", () => {
    updateLab(1, (l) => ({ ...l, track: "B", trackB: Object.fromEntries(c1.lab.trackB.questions.map((q) => [q.id, q.answerId])) }));
    expect(getDay(1).pass).toBeUndefined();
  });

  it("admin mode writes no points and no leaderboard payload (scenario 7)", () => {
    resetStore({ ...freshState(), admin: true });
    passDay1();
    expect(getDay(1).pass).toBeDefined(); // preview sandbox sees the pass
    expect(getState().days[1]).toBeUndefined(); // real progress untouched
    expect(getState().syncQueue).toEqual([]);
    expect(totals(DAY1).totalPoints).toBe(0);
  });
});
