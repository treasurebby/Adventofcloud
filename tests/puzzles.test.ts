import { describe, expect, it } from "vitest";
import type { MatchPuzzle, OrderPuzzle, ScenarioPuzzle, SnippetPuzzle, SpotMistakePuzzle, BossPuzzle } from "../src/content/types";
import { grade, isComplete } from "../src/puzzles/grading";

const base = { prompt: "Which fits?", points: 10, explanation: "x" };

describe("scenario", () => {
  const p: ScenarioPuzzle = { ...base, id: "s", type: "scenario", options: [{ id: "a", text: "A" }, { id: "b", text: "B" }], answerId: "b" };
  it("grades the chosen option", () => {
    expect(grade(p, "b")).toBe(true);
    expect(grade(p, "a")).toBe(false);
    expect(isComplete(p, undefined)).toBe(false);
  });
});

describe("match", () => {
  const p: MatchPuzzle = { ...base, id: "m", type: "match", pairs: [{ id: "x", service: "X", scenario: "jx" }, { id: "y", service: "Y", scenario: "jy" }] };
  it("needs every pair right", () => {
    expect(grade(p, { x: "x", y: "y" })).toBe(true);
    expect(grade(p, { x: "y", y: "x" })).toBe(false);
    expect(isComplete(p, { x: "x" })).toBe(false);
  });
});

describe("spot-mistake", () => {
  const p: SpotMistakePuzzle = { ...base, id: "d", type: "spot-mistake", hotspots: [{ id: "a", label: "A", x: 0, y: 0 }, { id: "b", label: "B", x: 0, y: 0 }], links: [], wrongHotspotId: "b" };
  it("checks the tapped hotspot", () => {
    expect(grade(p, "b")).toBe(true);
    expect(grade(p, "a")).toBe(false);
  });
});

describe("order", () => {
  const p: OrderPuzzle = { ...base, id: "o", type: "order", steps: ["1", "2", "3"] };
  it("requires the original order", () => {
    expect(grade(p, [0, 1, 2])).toBe(true);
    expect(grade(p, [1, 0, 2])).toBe(false);
    expect(grade(p, [0, 1])).toBe(false);
  });
});

describe("snippet", () => {
  const p: SnippetPuzzle = { ...base, id: "n", type: "snippet", template: "aws s3 {{a}}", blanks: [{ id: "a", accepted: ["sync"] }] };
  it("is case-insensitive and trimmed", () => {
    expect(grade(p, { a: "  SYNC " })).toBe(true);
    expect(grade(p, { a: "cp" })).toBe(false);
  });
});

describe("boss", () => {
  const s: ScenarioPuzzle = { ...base, id: "bs", type: "scenario", options: [{ id: "a", text: "A" }], answerId: "a" };
  const o: OrderPuzzle = { ...base, id: "bo", type: "order", steps: ["1", "2"] };
  const p: BossPuzzle = { ...base, id: "b", type: "boss", points: 20, parts: [s, o] };
  it("needs all parts correct", () => {
    expect(grade(p, ["a", [0, 1]])).toBe(true);
    expect(grade(p, ["a", [1, 0]])).toBe(false);
  });
});
