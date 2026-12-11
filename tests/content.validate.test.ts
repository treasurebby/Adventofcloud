// Content validation (brief section 11). Run alone with: npm run validate
import { describe, expect, it } from "vitest";
import { allContent } from "../src/content";
import type { PartPuzzle, Puzzle } from "../src/content/types";
import { CHARACTERS } from "../src/characters";
import { BADGES } from "../src/badges";
import { wrapLabel } from "../src/puzzles/SpotMistake";

const content = allContent();
const flat = (p: Puzzle): Puzzle[] => (p.type === "boss" ? [p, ...p.parts] : [p]);
const allPuzzles = content.flatMap((c) => c.puzzles.flatMap(flat));
const TYPES: Puzzle["type"][] = ["scenario", "match", "spot-mistake", "order", "snippet", "boss"];

function checkPart(p: PartPuzzle | Puzzle): string[] {
  const errs: string[] = [];
  if (/^what is /i.test(p.prompt)) errs.push(`${p.id}: definition question ("What is ...")`);
  if (!p.explanation.trim()) errs.push(`${p.id}: missing explanation`);
  if (p.type === "scenario") {
    if (!p.options.some((o) => o.id === p.answerId)) errs.push(`${p.id}: answerId not in options`);
    if (p.options.length < 3) errs.push(`${p.id}: needs at least 3 options`);
  }
  if (p.type === "snippet") {
    for (const b of p.blanks) if (!b.accepted.length) errs.push(`${p.id}: blank ${b.id} has no accepted answer`);
    for (const b of p.blanks) if (!p.template.includes(`{{${b.id}}}`)) errs.push(`${p.id}: blank ${b.id} not in template`);
  }
  if (p.type === "spot-mistake" && !p.hotspots.some((h) => h.id === p.wrongHotspotId)) errs.push(`${p.id}: wrongHotspotId missing`);
  if (p.type === "match" && new Set(p.pairs.map((x) => x.id)).size !== p.pairs.length) errs.push(`${p.id}: duplicate pair ids`);
  if (p.type === "order" && p.steps.length < 3) errs.push(`${p.id}: needs at least 3 steps`);
  return errs;
}

describe("content validation", () => {
  it("has content", () => expect(content.length).toBeGreaterThan(0));

  it("puzzle ids are unique across the app", () => {
    const ids = allPuzzles.map((p) => p.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it("every puzzle is well formed", () => {
    expect(allPuzzles.flatMap(checkPart)).toEqual([]);
  });

  it("no content string contains TODO", () => {
    const hits = content.filter((c) => JSON.stringify(c).includes("TODO")).map((c) => c.day);
    expect(hits).toEqual([]);
  });

  for (const c of content) {
    describe(`Day ${c.day}`, () => {
      it("has 8 puzzles, every type, and exactly one boss", () => {
        expect(c.puzzles.length).toBe(8);
        expect(c.puzzles.filter((p) => p.type === "boss").length).toBe(1);
        for (const t of TYPES) expect(c.puzzles.some((p) => p.type === t), `missing ${t}`).toBe(true);
      });

      it("boss is worth double and combines at least two parts", () => {
        const boss = c.puzzles.find((p) => p.type === "boss");
        const normal = c.puzzles.filter((p) => p.type !== "boss" && p.type !== "match");
        expect(boss && boss.type === "boss" && boss.parts.length >= 2).toBe(true);
        expect(boss?.points).toBe(2 * (normal[0]?.points ?? 0));
      });

      it("every service has a card and a character", () => {
        for (const s of c.services) {
          expect(CHARACTERS[s.character], `character ${s.character}`).toBeDefined();
          expect(s.job && s.useWhen && s.avoidWhen && s.example && s.info).toBeTruthy();
        }
        for (const r of c.showdown.rows) expect(c.services.some((s) => s.id === r.serviceId), r.serviceId).toBe(true);
        for (const l of c.showdown.scene.lines) expect(c.services.some((s) => s.id === l.serviceId), l.serviceId).toBe(true);
        expect(c.showdown.rows.length).toBe(c.services.length);
        for (const r of c.showdown.rows) expect(r.values.length).toBe(c.showdown.factors.length);
      });

      it("story is 3-5 sentences and Cloudy's bubbles are at most 25 words", () => {
        const sentences = c.story.paragraphs.join(" ").split(/(?<=[.!?])\s+/).filter(Boolean);
        expect(sentences.length).toBeGreaterThanOrEqual(3);
        expect(sentences.length).toBeLessThanOrEqual(5);
        for (const b of c.story.cloudy) expect(b.split(/\s+/).length, b).toBeLessThanOrEqual(25);
      });

      it("lab has 5-8 steps, cleanup, 3 verify items whose examples match, and 3 Track B questions", () => {
        expect(c.lab.steps.length).toBeGreaterThanOrEqual(5);
        expect(c.lab.steps.length).toBeLessThanOrEqual(8);
        expect(c.lab.cleanup.length).toBeGreaterThan(0);
        expect(c.lab.verify.length).toBe(3);
        for (const v of c.lab.verify) expect(new RegExp(v.pattern).test(v.example), v.id).toBe(true);
        expect(c.lab.trackB.questions.length).toBe(3);
        for (const q of c.lab.trackB.questions) expect(q.options.some((o) => o.id === q.answerId), q.id).toBe(true);
      });
    });
  }

  it("diagram labels fit their boxes (at most 2 lines of 19 characters)", () => {
    const bad = allPuzzles.flatMap((p) => (p.type === "spot-mistake" ? p.hotspots : []))
      .filter((h) => { const l = wrapLabel(h.label); return l.length > 2 || l.some((x) => x.length > 19); })
      .map((h) => h.label);
    expect(bad).toEqual([]);
  });

  it("diagram lines never run behind another box", () => {
    const bad: string[] = [];
    for (const p of allPuzzles) {
      if (p.type !== "spot-mistake") continue;
      for (const [a, b] of p.links) {
        const A = p.hotspots.find((h) => h.id === a), B = p.hotspots.find((h) => h.id === b);
        if (!A || !B) { bad.push(`${p.id}: ${a}-${b} missing`); continue; }
        for (const h of p.hotspots) {
          if (h === A || h === B) continue;
          for (let t = 0; t <= 1; t += 0.01) {
            const x = A.x + (B.x - A.x) * t, y = A.y + (B.y - A.y) * t;
            if (Math.abs(x - h.x) < 68 && Math.abs(y - h.y) < 22) { bad.push(`${p.id}: ${a}-${b} crosses ${h.id}`); break; }
          }
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it("every badge has artwork", () => {
    for (const b of BADGES) expect(CHARACTERS[b.character], b.id).toBeDefined();
  });
});
