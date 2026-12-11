import type { ScenarioPuzzle } from "../content/types";
import { seededShuffle } from "../shuffle";

export function Scenario({ p, value, onChange, locked, seed }: { p: ScenarioPuzzle; value: unknown; onChange: (v: string) => void; locked: boolean; seed: string }) {
  const options = seededShuffle(p.options, `${seed}:${p.id}`);
  return (
    <fieldset class="choices" disabled={locked}>
      <legend class="sr-only">Choose one</legend>
      {options.map((o) => (
        <label key={o.id} class={`choice ${value === o.id ? "choice-selected" : ""}`}>
          <input type="radio" name={p.id} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} />
          <span>{o.text}</span>
        </label>
      ))}
    </fieldset>
  );
}
