// Room content registry.
//
// SECURITY NOTE: every answer lives in this client-side code, so a determined student can read
// the answers in their browser. Server-side checking and anti-cheat are deferred (see README).
import type { DayContent } from "./types";
import { day1 } from "./day1";
import { day2 } from "./day2";
import { day3 } from "./day3";
import { day4 } from "./day4";
import { day5 } from "./day5";
import { day6 } from "./day6";
import { day7 } from "./day7";
import { day8 } from "./day8";
import { day9 } from "./day9";
import { day10 } from "./day10";
import { day11 } from "./day11";
import { day12 } from "./day12";

const CONTENT: Record<number, DayContent> = {
  1: day1, 2: day2, 3: day3, 4: day4, 5: day5, 6: day6,
  7: day7, 8: day8, 9: day9, 10: day10, 11: day11, 12: day12,
};

export function getContent(day: number): DayContent | undefined {
  return CONTENT[day];
}

export function allContent(): DayContent[] {
  return Object.values(CONTENT);
}
