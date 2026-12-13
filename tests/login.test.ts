import { describe, expect, it } from "vitest";
import { getState, logIn, logOut, resetStore, freshState, setState } from "../src/store";

const mem = new Map<string, string>();
(globalThis as { localStorage?: unknown }).localStorage = {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, v),
  removeItem: (k: string) => void mem.delete(k),
};

describe("log out and log in on the same browser", () => {
  it("keeps progress under the matric number", () => {
    resetStore(freshState());
    setState((s) => ({ ...s, profile: { name: "Ada", matric: "21cg012345", phone: "", consentAt: "x" }, badgesSeen: ["b1"] }));
    const id = getState().participantId;
    logOut();
    expect(getState().profile).toBeUndefined();
    expect(getState().participantId).not.toBe(id);
    expect(logIn("21CG000000")).toBe(false);
    expect(logIn(" 21CG012345 ")).toBe(true);
    expect(getState().participantId).toBe(id);
    expect(getState().badgesSeen).toEqual(["b1"]);
    expect(logIn("21CG012345")).toBe(false);
  });
});
