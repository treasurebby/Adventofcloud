// Game actions: the one place that applies scoring rules to stored progress.
import { dayConfig, CONFIG } from "./config";
import type { DayContent, Lab, Puzzle } from "./content/types";
import { getContent } from "./content";
import {
  dayPoints, isOnTime, isPass, keepBest, nextStreak, onTimeDeadline, puzzleAward, scorePercent,
} from "./scoring";
import { getDay, getState, setDay, setState, type DayProgress, type LabState } from "./store";
import { now } from "./time";
import { isReadOnly } from "./unlock";
import { computeBadges } from "./badges";
import { enqueueEvent } from "./sync";

export function maxPoints(c: DayContent): number {
  return c.puzzles.reduce((sum, p) => sum + p.points, 0);
}

function canScore(day: number): boolean {
  return !isReadOnly(day, now().getTime());
}

export function markVisited(day: number, tab: string): void {
  if (getDay(day).visited.includes(tab)) return;
  setDay(day, (d) => ({ ...d, visited: [...d.visited, tab] }));
}

export function useHint(day: number, puzzleId: string): void {
  if (!canScore(day)) return;
  setDay(day, (d) => {
    const a = d.attemptState[puzzleId] ?? { tries: 0, correct: false, firstTryCorrect: false, hintsUsed: 0 };
    if (a.correct || a.hintsUsed > 0) return d;
    return { ...d, hintsTotal: d.hintsTotal + 1, attemptState: { ...d.attemptState, [puzzleId]: { ...a, hintsUsed: 1 } } };
  });
}

/** Record one submitted answer. Returns points awarded for it (0 if wrong or read-only). */
export function answerPuzzle(day: number, puzzle: Puzzle, correct: boolean): number {
  const content = getContent(day);
  if (!content || !canScore(day)) return 0;
  let award = 0;
  setDay(day, (d) => {
    const prev = d.attemptState[puzzle.id] ?? { tries: 0, correct: false, firstTryCorrect: false, hintsUsed: 0 };
    if (prev.correct || prev.revealed) return d;
    const firstTry = prev.tries === 0;
    const firstTryCorrect = firstTry && correct;
    const attemptState = { ...d.attemptState, [puzzle.id]: { ...prev, tries: prev.tries + 1, correct, firstTryCorrect } };
    let best = d.best;
    if (correct) {
      award = puzzleAward(puzzle.points, { firstTry: firstTryCorrect && d.attempt === 1, hintsUsed: prev.hintsUsed });
      best = { ...d.best, [puzzle.id]: keepBest(d.best[puzzle.id], award) };
    }
    const firstTryPoints = content.puzzles
      .filter((p) => attemptState[p.id]?.firstTryCorrect)
      .reduce((s, p) => s + p.points, 0);
    const bestPercent = Math.max(d.bestPercent, scorePercent(firstTryPoints, maxPoints(content)));
    return { ...d, attemptState, best, bestPercent };
  });
  tryPass(day);
  return award;
}

export function revealAnswer(day: number, puzzleId: string): void {
  if (!canScore(day)) return;
  setDay(day, (d) => {
    const a = d.attemptState[puzzleId] ?? { tries: 0, correct: false, firstTryCorrect: false, hintsUsed: 0 };
    if (a.correct) return d;
    return { ...d, attemptState: { ...d.attemptState, [puzzleId]: { ...a, tries: Math.max(1, a.tries), revealed: true } } };
  });
}

export function retake(day: number): void {
  if (!canScore(day)) return;
  setDay(day, (d) => ({ ...d, attempt: d.attempt + 1, attemptState: {} }));
}

export function labAccepted(lab: Lab, s: LabState): number {
  if (s.track === "B") {
    return lab.trackB.questions.filter((q) => s.trackB[q.id] === q.answerId).length;
  }
  if (s.cleanup.length < lab.cleanup.length) return 0;
  return lab.verify.filter((v) => new RegExp(v.pattern).test((s.inputs[v.id] ?? "").trim())).length;
}

export function updateLab(day: number, update: (l: LabState) => LabState): void {
  if (!canScore(day)) return;
  setDay(day, (d) => ({ ...d, lab: update(d.lab) }));
  tryPass(day);
}

function bestPuzzlePoints(d: DayProgress): number {
  return Object.values(d.best).reduce((s, n) => s + n, 0);
}

/** Points a passed day is worth right now (best results can still improve after passing). */
export function pointsForDay(day: number, d: DayProgress | undefined): number {
  const c = getContent(day);
  if (!d?.pass || !c) return 0;
  return dayPoints({
    day,
    bestPuzzlePoints: bestPuzzlePoints(d),
    labAccepted: labAccepted(c.lab, d.lab),
    streak: d.pass.streak,
    onTime: d.pass.onTime,
  });
}

function tryPass(day: number): void {
  const d = getDay(day);
  const c = getContent(day);
  const cfg = dayConfig(day);
  if (d.pass || !c || !cfg) return;
  const lab = labAccepted(c.lab, d.lab);
  if (!isPass(d.bestPercent, lab)) return;
  const at = now();
  const onTime = isOnTime(cfg, at.getTime());
  const prevStreak = day > 1 ? getDay(day - 1).pass?.streak ?? 0 : 0;
  setDay(day, (x) => ({
    ...x,
    pass: {
      at: at.toISOString(),
      streak: nextStreak(prevStreak, onTime),
      onTime,
      attempt: x.attempt,
      percent: x.bestPercent,
      hintsUsed: x.hintsTotal,
      track: x.lab.track,
    },
  }));
  const p = getDay(day).pass;
  if (p && !getState().admin) {
    enqueueEvent("pass", snapshot(), {
      day: String(day),
      dayScorePercent: String(p.percent),
      hintsUsed: String(p.hintsUsed),
      track: p.track,
      onTime: String(p.onTime),
    });
  }
}

/** Real (non-preview) totals. Admin preview progress never appears here. */
export function totals(nowMs = now().getTime()) {
  const s = getState();
  const passed = CONFIG.days.filter((c) => s.days[c.day]?.pass);
  const totalPoints = passed.reduce((sum, c) => sum + pointsForDay(c.day, s.days[c.day]), 0);
  return {
    totalPoints,
    daysPassed: passed.length,
    streak: currentStreak(s.days, nowMs),
    badges: computeBadges(s.days),
  };
}

/** Streak of the latest passed day, or 0 once the following day's on-time window has gone. */
export function currentStreak(days: Record<number, DayProgress | undefined>, nowMs: number): number {
  let last = 0;
  for (const c of CONFIG.days) if (days[c.day]?.pass) last = c.day;
  if (!last) return 0;
  const next = dayConfig(last + 1);
  if (next && !days[last + 1]?.pass && nowMs >= onTimeDeadline(next)) return 0;
  return days[last]?.pass?.streak ?? 0;
}

export function snapshot() {
  const s = getState();
  const t = totals();
  return {
    participantId: s.participantId,
    name: s.profile?.name ?? "",
    matric: s.profile?.matric ?? "",
    phone: s.profile?.phone ?? "",
    totalPoints: String(t.totalPoints),
    streak: String(t.streak),
    daysPassed: String(t.daysPassed),
    badgeCount: String(t.badges.length),
  };
}

export function register(profile: { name: string; matric: string; phone: string }): void {
  setState((s) => ({ ...s, profile: { ...profile, consentAt: now().toISOString() } }));
  if (!getState().admin) enqueueEvent("register", snapshot(), {});
}
