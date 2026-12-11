// All scoring rules (brief 9.1-9.2) as pure functions.
import { CONFIG, type DayConfig } from "./config";
import { lagosParts } from "./time";

export const HINT_COST = 3;
export const LAB_POINTS_PER_ITEM = 10;
export const ON_TIME_BONUS = 25;
export const DAY12_BOSS_BONUS = 100;
export const LAB_ITEMS_TO_PASS = 2;
const DAY_MS = 24 * 3600 * 1000;

/**
 * Points for one puzzle answer.
 * Full points only when correct on the very first try of the first attempt.
 * Otherwise half (rounded down). Each hint then costs 3, never below 0.
 */
export function puzzleAward(points: number, opts: { firstTry: boolean; hintsUsed: number }): number {
  const base = opts.firstTry ? points : Math.floor(points / 2);
  return Math.max(0, base - HINT_COST * opts.hintsUsed);
}

/** Only the best result per puzzle counts: retakes can never farm points. */
export function keepBest(previous: number | undefined, next: number): number {
  return Math.max(previous ?? 0, next);
}

/** Percentage of the day's puzzle max answered correctly on first try within one attempt. */
export function scorePercent(earnedFirstTryPoints: number, maxPoints: number): number {
  if (maxPoints <= 0) return 0;
  return Math.floor((earnedFirstTryPoints / maxPoints) * 100);
}

export function isPass(percent: number, labAccepted: number): boolean {
  return percent >= CONFIG.passMarkPercent && labAccepted >= LAB_ITEMS_TO_PASS;
}

/** End of a day's on-time window: its own Lagos calendar date, or closesAt for Day 12. */
export function onTimeDeadline(cfg: DayConfig): number {
  if (cfg.closesAt) return Date.parse(cfg.closesAt);
  return Date.parse(cfg.unlockAt) + DAY_MS;
}

export function isOnTime(cfg: DayConfig, passedAtMs: number): boolean {
  const deadline = onTimeDeadline(cfg);
  return cfg.closesAt ? passedAtMs <= deadline : passedAtMs < deadline;
}

/** Streak after passing a day. A late pass breaks it (0); the next on-time day starts again at 1. */
export function nextStreak(previousDayStreak: number, onTime: boolean): number {
  return onTime ? previousDayStreak + 1 : 0;
}

/** 1.0 with no streak, +0.1 per extra consecutive day, capped at 1.5. Never below 1. */
export function streakMultiplier(streak: number): number {
  return 1 + 0.1 * Math.min(Math.max(streak - 1, 0), 5);
}

export interface DayScoreInput {
  day: number;
  bestPuzzlePoints: number;
  labAccepted: number;
  streak: number;
  onTime: boolean;
}

/** Multiplier applies to puzzle and lab points; bonuses are flat. */
export function dayPoints(i: DayScoreInput): number {
  const earned = i.bestPuzzlePoints + LAB_POINTS_PER_ITEM * i.labAccepted;
  let total = Math.round(earned * streakMultiplier(i.streak));
  if (i.onTime) total += ON_TIME_BONUS;
  if (i.day === 12) total += DAY12_BOSS_BONUS;
  return total;
}

export function isNightOwl(passedAtMs: number): boolean {
  return lagosParts(passedAtMs).hour === 0;
}
