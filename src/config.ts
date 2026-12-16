// Every organiser-editable value lives here. See README.md for how to fill in the Google Form parts.

export type ThemeCategory =
  | "compute" | "storage" | "database" | "devtools" | "networking" | "serverless"
  | "analytics" | "security" | "aiml" | "integration" | "management";

export interface DayConfig {
  day: number;
  id: string;
  title: string;
  themeCategory: ThemeCategory;
  /** ISO string with explicit +01:00 offset (Lagos). */
  unlockAt: string;
  /** Optional hard close. After it, the room is read-only. */
  closesAt?: string;
}

export const CONFIG = {
  timezone: "Africa/Lagos",
  /** Lagos is UTC+1 all year (no daylight saving). */
  timezoneOffsetHours: 1,
  days: [
    { day: 1, id: "foundations", title: "Cloud Foundations and Safety", themeCategory: "management", unlockAt: "2026-12-20T00:00:00+01:00" },
    { day: 2, id: "storage", title: "Storage Kingdom", themeCategory: "storage", unlockAt: "2026-12-21T00:00:00+01:00" },
    { day: 3, id: "compute", title: "Compute Land", themeCategory: "compute", unlockAt: "2026-12-22T00:00:00+01:00" },
    { day: 4, id: "database", title: "Database Dimension", themeCategory: "database", unlockAt: "2026-12-23T00:00:00+01:00" },
    { day: 5, id: "network", title: "Network North Pole", themeCategory: "networking", unlockAt: "2026-12-24T00:00:00+01:00" },
    { day: 6, id: "security", title: "Security Fortress", themeCategory: "security", unlockAt: "2026-12-25T00:00:00+01:00" },
    { day: 7, id: "serverless", title: "Serverless and Messaging Workshop", themeCategory: "serverless", unlockAt: "2026-12-26T00:00:00+01:00" },
    { day: 8, id: "watchtower", title: "Watchtower", themeCategory: "management", unlockAt: "2026-12-27T00:00:00+01:00" },
    { day: 9, id: "automation", title: "Automation Elves", themeCategory: "devtools", unlockAt: "2026-12-28T00:00:00+01:00" },
    { day: 10, id: "cost", title: "Cost and Architecture", themeCategory: "management", unlockAt: "2026-12-29T00:00:00+01:00" },
    { day: 11, id: "data-ai", title: "Data and AI Sleigh", themeCategory: "aiml", unlockAt: "2026-12-30T00:00:00+01:00" },
    { day: 12, id: "boss", title: "BOSS LEVEL: Countdown to Midnight", themeCategory: "integration", unlockAt: "2026-12-31T00:00:00+01:00", closesAt: "2027-01-03T23:59:59+01:00" },
  ] as DayConfig[],
  /** Executive dashboard address and passcode come from .env (run `npm run exec-setup`), never from Git.
      The dashboard opens at #/<adminPath>; no link to it appears in the app. Empty = dashboard off. */
  adminPath: (import.meta.env.VITE_ADMIN_PATH ?? "").trim(),
  /** SHA-256 fingerprint of the passcode, so the passcode itself is not in the site's code. */
  adminPasscodeSha256: (import.meta.env.VITE_ADMIN_PASSCODE_SHA256 ?? "").trim().toLowerCase(),
  passMarkPercent: 70,
  googleForm: {
    /** e.g. https://docs.google.com/forms/d/e/XXXX/formResponse . Empty = sync disabled. */
    formResponseUrl: "https://docs.google.com/forms/d/e/1FAIpQLScVFMFvChhAF2XwKWrkVBcFWe9KneQ-z4o7W83SKReImwFRoQ/formResponse",
    fields: {
      participantId: "entry.1087054786",
      name: "entry.1531099520",
      matric: "entry.1005089668",
      phone: "entry.1832903634",
      event: "entry.1034901942",
      day: "entry.618152436",
      dayScorePercent: "entry.373844170",
      hintsUsed: "entry.745456652",
      track: "entry.975722757",
      onTime: "entry.232190926",
      totalPoints: "entry.392269585",
      streak: "entry.623845712",
      daysPassed: "entry.1515399791",
      badgeCount: "entry.357911672",
      progressCode: "entry.640487995",
      day12Submission: "entry.805792022",
    },
  },
  /** Published CSV of the public Leaderboard tab ONLY. Empty = local leaderboard only. */
  leaderboardCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ7yi8-erAW0mW1iuW4w_irIogeZUzbnjzOECbh_cBHBTIF1dY8ljs1Y0oJIMDduhDnGxiqtRWaFTVK/pub?gid=946913161&single=true&output=csv",
  /** Optional: link to the private organiser Google Sheet, shown on the executive dashboard. Google still controls who can open it. */
  organiserSheetUrl: "https://docs.google.com/spreadsheets/d/1YbAC0UjepDg16N56FrD2TR3bP0kC68E4SAyUvV_FkCI/edit",
  hashtag: "#AdventOfCloud",
  shareInvite: "Learn AWS with me, one lesson a day until New Year’s Eve.",
};

export function dayConfig(day: number): DayConfig | undefined {
  return CONFIG.days.find((d) => d.day === day);
}
