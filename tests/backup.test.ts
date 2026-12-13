import { describe, expect, it } from "vitest";
import { backupCode, emptyDay, freshState, readBackupCode } from "../src/store";

describe("backup code", () => {
  it("round-trips id, profile and progress, never executive mode", () => {
    const s = { ...freshState(), admin: true, profile: { name: "á»ŒlÃ¡ âœ¨", matric: "21CG012345", phone: "", consentAt: "2026-12-14T00:00:00Z" }, days: { 1: { ...emptyDay(), bestPercent: 80 } } } as ReturnType<typeof freshState>;
    const back = readBackupCode(backupCode(s));
    expect(back?.participantId).toBe(s.participantId);
    expect(back?.profile?.name).toBe("á»ŒlÃ¡ âœ¨");
    expect(back?.days[1]?.bestPercent).toBe(80);
    expect(back?.admin).toBe(false);
  });
  it("rejects junk", () => {
    expect(readBackupCode("hello")).toBeNull();
    expect(readBackupCode("AOC1-!!!")).toBeNull();
  });
});
