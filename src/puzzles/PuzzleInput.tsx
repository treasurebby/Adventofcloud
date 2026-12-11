import type { Puzzle } from "../content/types";
import { seededShuffle } from "../shuffle";
import { Match } from "./Match";
import { Order } from "./Order";
import { Scenario } from "./Scenario";
import { Snippet } from "./Snippet";
import { SpotMistake } from "./SpotMistake";

export interface InputProps { p: Puzzle; value: unknown; onChange: (v: unknown) => void; locked: boolean; seed: string }

/** Starting value: order puzzles begin shuffled, boss puzzles hold one value per part. */
export function initialValue(p: Puzzle, seed: string): unknown {
  if (p.type === "order") {
    const idx = p.steps.map((_, i) => i);
    let shuffled = seededShuffle(idx, `${seed}:${p.id}`);
    if (shuffled.every((n, i) => n === i)) shuffled = idx.slice().reverse();
    return shuffled;
  }
  if (p.type === "boss") return p.parts.map((part) => initialValue(part, seed));
  return undefined;
}

export function PuzzleInput({ p, value, onChange, locked, seed }: InputProps) {
  switch (p.type) {
    case "scenario": return <Scenario p={p} value={value} onChange={onChange} locked={locked} seed={seed} />;
    case "match": return <Match p={p} value={value} onChange={onChange} locked={locked} seed={seed} />;
    case "spot-mistake": return <SpotMistake p={p} value={value} onChange={onChange} locked={locked} />;
    case "order": return <Order p={p} value={value} onChange={onChange} locked={locked} />;
    case "snippet": return <Snippet p={p} value={value} onChange={onChange} locked={locked} />;
    case "boss": {
      const v = Array.isArray(value) ? value : [];
      return (
        <div class="boss-parts">
          {p.parts.map((part, i) => (
            <section class="boss-part" key={part.id}>
              <h4>Part {i + 1}</h4>
              <p>{part.prompt}</p>
              <PuzzleInput
                p={part}
                value={v[i]}
                locked={locked}
                seed={seed}
                onChange={(nv) => onChange(v.map((old, j) => (j === i ? nv : old)))}
              />
            </section>
          ))}
        </div>
      );
    }
  }
}
