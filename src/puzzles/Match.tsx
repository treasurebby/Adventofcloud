import { useState } from "preact/hooks";
import type { MatchPuzzle } from "../content/types";
import { seededShuffle } from "../shuffle";
import type { MatchValue } from "./grading";

/** Tap a service, then tap the job it fits. Works by touch, mouse and keyboard; no drag needed. */
export function Match({ p, value, onChange, locked, seed }: { p: MatchPuzzle; value: unknown; onChange: (v: MatchValue) => void; locked: boolean; seed: string }) {
  const v = (value ?? {}) as MatchValue;
  const [picked, setPicked] = useState<string | null>(null);
  const services = seededShuffle(p.pairs, `${seed}:${p.id}:s`);
  const scenarios = seededShuffle(p.pairs, `${seed}:${p.id}:j`);
  const used = new Set(Object.values(v));
  const nameOf = (id: string) => p.pairs.find((x) => x.id === id)?.service ?? "";

  const place = (scenarioId: string) => {
    if (locked || !picked) return;
    const next: MatchValue = {};
    for (const [k, s] of Object.entries(v)) if (s !== picked) next[k] = s;
    next[scenarioId] = picked;
    onChange(next);
    setPicked(null);
  };
  const clear = (scenarioId: string) => {
    const next = { ...v };
    delete next[scenarioId];
    onChange(next);
  };

  return (
    <div class="match">
      <p class="muted">Tap a service, then tap the job it fits best.</p>
      <div class="match-chips" role="group" aria-label="Services">
        {services.map((s) => (
          <button
            type="button"
            key={s.id}
            disabled={locked}
            class={`chip ${picked === s.id ? "chip-picked" : ""} ${used.has(s.id) ? "chip-used" : ""}`}
            aria-pressed={picked === s.id}
            onClick={() => setPicked(picked === s.id ? null : s.id)}
          >
            {s.service}
          </button>
        ))}
      </div>
      <ul class="match-slots">
        {scenarios.map((s) => (
          <li key={s.id} class="match-slot">
            <button type="button" class="match-target" disabled={locked || !picked} onClick={() => place(s.id)}>
              {s.scenario}
            </button>
            <span class="match-assigned">
              {v[s.id] ? (
                <>
                  <strong>{nameOf(v[s.id] as string)}</strong>
                  {!locked && <button type="button" class="btn-link" onClick={() => clear(s.id)} aria-label={`Clear ${nameOf(v[s.id] as string)}`}>clear</button>}
                </>
              ) : (
                <span class="muted">empty</span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
