import { describe, expect, it } from "vitest";
import { parseHash } from "../src/router";
import { passcodeMatches, sha256Hex } from "../src/passcode";

describe("executive dashboard address", () => {
  it("opens only at the private path from .env", () => {
    expect(parseHash("#/exec-abc123", "exec-abc123")).toEqual({ name: "admin" });
  });
  it("is not reachable at the obvious #/admin", () => {
    expect(parseHash("#/admin", "exec-abc123")).toEqual({ name: "notfound" });
  });
  it("is switched off when no path is set", () => {
    expect(parseHash("#/exec-abc123", "")).toEqual({ name: "notfound" });
  });
});

describe("executive passcode", () => {
  it("matches only the passcode behind the fingerprint", async () => {
    const fp = await sha256Hex("frost-comet-1a2b3c4d-holly");
    expect(fp).toMatch(/^[0-9a-f]{64}$/);
    expect(await passcodeMatches("frost-comet-1a2b3c4d-holly", fp)).toBe(true);
    expect(await passcodeMatches("frost-comet-1a2b3c4d-hollY", fp)).toBe(false);
  });
  it("refuses everything when no fingerprint is set", async () => {
    expect(await passcodeMatches("", "")).toBe(false);
    expect(await passcodeMatches("anything", "not-a-hash")).toBe(false);
  });
});
