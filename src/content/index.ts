// Room content registry.
//
// SECURITY NOTE: every answer lives in this client-side code, so a determined student can read
// the answers in their browser. Server-side checking and anti-cheat are deferred (see README).
import type { DayContent } from "./types";
import { day1 } from "./day1";
import { day2 } from "./day2";

const CONTENT: Record<number, DayContent> = { 1: day1, 2: day2 };

export function getContent(day: number): DayContent | undefined {
  return CONTENT[day];
}

export function allContent(): DayContent[] {
  return Object.values(CONTENT);
}
