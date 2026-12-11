import { describe, expect, it } from "vitest";
import { funnel, scheduleStatus } from "../src/pages/Admin";
import type { BoardRow } from "../src/sync";

const at = (iso: string) => Date.parse(iso);
const row = (daysPassed: number): BoardRow => ({ participantId: `p${daysPassed}`, name: "x", points: 0, streak: 0, daysPassed, badgeCount: 0, timestamp: 0 });

describe("executive dashboard", () => {
  it("labels the schedule from Lagos time", () => {
    expect(scheduleStatus(1, at("2026-12-13T23:59:00+01:00")).label).toMatch(/^Opens in/);
    expect(scheduleStatus(1, at("2026-12-14T09:00:00+01:00")).label).toBe("Open, on time");
    expect(scheduleStatus(1, at("2026-12-15T09:00:00+01:00")).label).toBe("Open, late only");
    expect(scheduleStatus(12, at("2026-12-27T09:00:00+01:00")).label).toBe("Open, on time");
    expect(scheduleStatus(12, at("2026-12-29T00:00:00+01:00")).label).toBe("Closed");
  });
  it("counts how many learners reached each day", () => {
    const f = funnel([row(1), row(2), row(2), row(0)]);
    expect(f.slice(0, 3)).toEqual([3, 2, 0]);
    expect(f).toHaveLength(12);
  });
});
