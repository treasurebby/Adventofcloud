// Badge definitions (brief 9.3). Each has its own unlock rule and character artwork.
import { isNightOwl } from "./scoring";
import type { DayProgress } from "./store";

type Days = Record<number, DayProgress | undefined>;

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  /** Character registry key used as artwork. */
  character: string;
  unlocked: (days: Days) => boolean;
}

const passed = (days: Days) => Object.values(days).filter((d): d is DayProgress => !!d?.pass);

export const BADGES: BadgeDef[] = [
  {
    id: "bucket-boss", name: "Bucket Boss", character: "s3",
    description: "Scored 100% on the Day 2 puzzles.",
    unlocked: (d) => (d[2]?.bestPercent ?? 0) >= 100,
  },
  {
    id: "compute-captain", name: "Compute Captain", character: "ec2",
    description: "Passed Day 3 on your first attempt.",
    unlocked: (d) => d[3]?.pass?.attempt === 1,
  },
  {
    id: "no-hints-hero", name: "No-Hints Hero", character: "iam",
    description: "Passed 3 days without using a single hint.",
    unlocked: (d) => passed(d).filter((p) => p.pass?.hintsUsed === 0).length >= 3,
  },
  {
    id: "streak-7", name: "Streak 7", character: "cloudy",
    description: "Kept a 7-day on-time streak.",
    unlocked: (d) => passed(d).some((p) => (p.pass?.streak ?? 0) >= 7),
  },
  {
    id: "full-12", name: "Full 12/12", character: "cloudy",
    description: "Passed all 12 lessons. Midnight came and everything held.",
    unlocked: (d) => passed(d).length >= 12,
  },
  {
    id: "night-owl", name: "Night Owl", character: "region",
    description: "Passed a day between midnight and 1am, Lagos time.",
    unlocked: (d) => passed(d).some((p) => !!p.pass && isNightOwl(Date.parse(p.pass.at))),
  },
];

export function computeBadges(days: Days): BadgeDef[] {
  return BADGES.filter((b) => b.unlocked(days));
}
