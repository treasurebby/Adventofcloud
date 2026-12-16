import type { Lab } from "../content/types";
import { labAccepted, updateLab } from "../game";
import { LAB_ITEMS_TO_PASS, LAB_POINTS_PER_ITEM } from "../scoring";
import type { LabState } from "../store";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Flashbar } from "../ui/Flashbar";

export function LabView({ day, lab, state, readOnly, onDone }: { day: number; lab: Lab; state: LabState; readOnly: boolean; onDone: () => void }) {
  const set = (fn: (l: LabState) => LabState) => updateLab(day, fn);
  const accepted = labAccepted(lab, state);
  const cleanupDone = state.cleanup.length >= lab.cleanup.length;

  return (
    <div>
      <section class="card">
        <h3>{lab.title}</h3>
        <p>{lab.intro}</p>
        <div class="segmented" role="radiogroup" aria-label="Choose your lab track">
          {(["A", "B"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={state.track === t}
              class={state.track === t ? "seg-on" : ""}
              disabled={readOnly}
              onClick={() => set((l) => ({ ...l, track: t }))}
            >
              {t === "A" ? "Track A: in my own AWS account" : "Track B: no account or card"}
            </button>
          ))}
        </div>
        <p class="muted">Both tracks earn the same pass credit. Pick the one that fits you today.</p>
      </section>

      {state.track === "A" ? (
        <>
          <Flashbar type="warning"><strong>Free Tier safety:</strong> {lab.safety}</Flashbar>
          <section class="card">
            <h3>Steps</h3>
            <ol class="lab-steps">
              {lab.steps.map((s, i) => (
                <li key={i}>
                  <p>{s.text}</p>
                  <p class="lab-expect"><strong>You should see:</strong> {s.expect}</p>
                </li>
              ))}
            </ol>
          </section>
          <section class="card">
            <h3>Prove it</h3>
            <p class="muted">We check the format only. Use your own real values.</p>
            {lab.verify.map((v) => {
              const val = state.inputs[v.id] ?? "";
              const ok = new RegExp(v.pattern).test(val.trim());
              return (
                <div class="field" key={v.id}>
                  <label for={`v-${v.id}`}>{v.label}</label>
                  <p class="muted small">{v.help} Example format: <code>{v.example}</code></p>
                  <input
                    id={`v-${v.id}`}
                    value={val}
                    disabled={readOnly}
                    autocapitalize="off"
                    spellcheck={false}
                    aria-invalid={val ? !ok : undefined}
                    onInput={(e) => {
                      const text = (e.target as HTMLInputElement).value;
                      set((l) => ({ ...l, inputs: { ...l.inputs, [v.id]: text } }));
                    }}
                  />
                  {val && <Badge color={ok ? "green" : "red"}>{ok ? "Format looks right" : "That does not match the expected format"}</Badge>}
                </div>
              );
            })}
            <div class="field">
              <label for="surprised">What surprised you? (one or two sentences)</label>
              <textarea
                id="surprised"
                rows={2}
                value={state.surprised}
                disabled={readOnly}
                onInput={(e) => {
                  const text = (e.target as HTMLTextAreaElement).value;
                  set((l) => ({ ...l, surprised: text }));
                }}
              />
            </div>
          </section>
          <section class="card">
            <h3>Cleanup (required)</h3>
            <p>Delete these so nothing keeps running. Tick each one when it is gone.</p>
            {lab.cleanup.map((c, i) => (
              <label class="check" key={i}>
                <input
                  type="checkbox"
                  disabled={readOnly}
                  checked={state.cleanup.includes(i)}
                  onChange={(e) => {
                    const on = (e.target as HTMLInputElement).checked;
                    set((l) => ({ ...l, cleanup: on ? [...l.cleanup, i] : l.cleanup.filter((x) => x !== i) }));
                  }}
                />
                <span>{c}</span>
              </label>
            ))}
            {!cleanupDone && <p class="muted">Your answers count once every cleanup item is ticked.</p>}
          </section>
        </>
      ) : (
        <section class="card">
          <p>{lab.trackB.intro}</p>
          <h3>{lab.trackB.exhibitTitle}</h3>
          <pre class="exhibit">{lab.trackB.exhibit}</pre>
          {lab.trackB.questions.map((q, n) => {
            const chosen = state.trackB[q.id];
            return (
              <fieldset class="choices" key={q.id} disabled={readOnly}>
                <legend><strong>Q{n + 1}.</strong> {q.prompt}</legend>
                {q.options.map((o) => (
                  <label key={o.id} class={`choice ${chosen === o.id ? "choice-selected" : ""}`}>
                    <input
                      type="radio"
                      name={q.id}
                      checked={chosen === o.id}
                      onChange={() => set((l) => ({ ...l, trackB: { ...l.trackB, [q.id]: o.id } }))}
                    />
                    <span>{o.text}</span>
                  </label>
                ))}
                {chosen && (
                  <p class={chosen === q.answerId ? "ok" : "bad"}>
                    {chosen === q.answerId ? `Correct. ${q.explanation}` : "Not this one. Look at the exhibit again."}
                  </p>
                )}
              </fieldset>
            );
          })}
        </section>
      )}

      <section class="card">
        <p>
          <strong>{accepted} of 3</strong> lab items accepted ({accepted * LAB_POINTS_PER_ITEM} points before streak bonus).
          You need {LAB_ITEMS_TO_PASS} to pass.
        </p>
        <Button variant="primary" disabled={accepted < LAB_ITEMS_TO_PASS} onClick={onDone}>Finish the lesson</Button>
      </section>
    </div>
  );
}
