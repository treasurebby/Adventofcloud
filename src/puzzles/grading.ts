// Pure answer checking for every puzzle type.
import type { Puzzle, PartPuzzle } from "../content/types";

/** Answer shapes per type. */
export type ScenarioValue = string | null;
/** pair.id (scenario) -> pair.id of the service the learner placed there */
export type MatchValue = Record<string, string>;
export type SpotValue = string | null;
/** Original step indexes in the learner's chosen order. */
export type OrderValue = number[];
export type SnippetValue = Record<string, string>;
export type BossValue = unknown[];
export type AnswerValue = ScenarioValue | MatchValue | SpotValue | OrderValue | SnippetValue | BossValue;

export const normalise = (s: string): string => s.trim().replace(/\s+/g, " ").toLowerCase();

export function gradePart(p: PartPuzzle, value: unknown): boolean {
  switch (p.type) {
    case "scenario":
      return value === p.answerId;
    case "spot-mistake":
      return value === p.wrongHotspotId;
    case "match": {
      const v = (value ?? {}) as MatchValue;
      return p.pairs.every((pair) => v[pair.id] === pair.id);
    }
    case "order": {
      const v = (value ?? []) as OrderValue;
      return v.length === p.steps.length && v.every((idx, i) => idx === i);
    }
    case "snippet": {
      const v = (value ?? {}) as SnippetValue;
      return p.blanks.every((b) => b.accepted.some((a) => normalise(a) === normalise(v[b.id] ?? "")));
    }
  }
}

export function grade(p: Puzzle, value: unknown): boolean {
  if (p.type === "boss") {
    const v = Array.isArray(value) ? value : [];
    return p.parts.every((part, i) => gradePart(part, v[i]));
  }
  return gradePart(p, value);
}

/** True once the learner has given something for every input of the puzzle. */
export function isComplete(p: Puzzle, value: unknown): boolean {
  switch (p.type) {
    case "scenario":
    case "spot-mistake":
      return typeof value === "string";
    case "match":
      return p.pairs.every((pair) => !!(value as MatchValue | undefined)?.[pair.id]);
    case "order":
      return Array.isArray(value) && value.length === p.steps.length;
    case "snippet":
      return p.blanks.every((b) => !!(value as SnippetValue | undefined)?.[b.id]?.trim());
    case "boss": {
      const v = Array.isArray(value) ? value : [];
      return p.parts.every((part, i) => isComplete(part, v[i]));
    }
  }
}
