// Plays a room's puzzles one at a time, in a seeded order per attempt.
import { useState } from "preact/hooks";
import type { DayContent, Puzzle } from "../content/types";
import { Character } from "../characters";
import { answerPuzzle, maxPoints, retake, revealAnswer, useHint } from "../game";
import { HINT_COST } from "../scoring";
import { attemptSeed, seededShuffle } from "../shuffle";
import type { DayProgress } from "../store";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Flashbar } from "../ui/Flashbar";
import { ProgressBar } from "../ui/ProgressBar";
import { grade, isComplete } from "./grading";
import { initialValue, PuzzleInput } from "./PuzzleInput";

const TYPE_LABEL: Record<Puzzle["type"], string> = {
  scenario: "Scenario",
  match: "Match up",
  "spot-mistake": "Spot the mistake",
  order: "Put in order",
  snippet: "Fill the snippet",
  boss: "MINI BOSS",
};

export function PuzzleRunner({ content, progress, participantId, readOnly, onFinish }: {
  content: DayContent;
  progress: DayProgress;
  participantId: string;
  readOnly: boolean;
  onFinish: () => void;
}) {
  const day = content.day;
  const seed = attemptSeed(participantId, day, progress.attempt);
  const puzzles = seededShuffle(content.puzzles, seed);
  const firstOpen = puzzles.findIndex((p) => {
    const a = progress.attemptState[p.id];
    return !a?.correct && !a?.revealed;
  });
  const [index, setIndex] = useState(firstOpen < 0 ? puzzles.length : firstOpen);
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [lastAward, setLastAward] = useState<number | null>(null);

  if (readOnly) {
    return (
      <div>
        <Flashbar type="info">This lesson has closed. You can read every answer, but nothing new scores.</Flashbar>
        {content.puzzles.map((p) => (
          <section class="card" key={p.id}>
            <h3>{p.prompt}</h3>
            <p>{p.explanation}</p>
          </section>
        ))}
      </div>
    );
  }

  const done = puzzles.filter((p) => progress.attemptState[p.id]?.correct || progress.attemptState[p.id]?.revealed).length;

  if (index >= puzzles.length) {
    const firstTry = content.puzzles.filter((p) => progress.attemptState[p.id]?.firstTryCorrect).reduce((s, p) => s + p.points, 0);
    const pct = Math.floor((firstTry / maxPoints(content)) * 100);
    return (
      <div class="card center">
        <Character id="cloudy" expression={pct >= 70 ? "celebrating" : "thinking"} size={110} />
        <h3>Attempt {progress.attempt} finished: {pct}% correct first time</h3>
        <p>
          Your best so far is <strong>{progress.bestPercent}%</strong>. You need 70% to pass the puzzles.
          {progress.bestPercent >= 70 ? " Puzzles cleared. Head to the lab." : " Retake to try again with a fresh shuffle."}
        </p>
        <p class="muted">Retakes count toward passing, but they earn at most half points per puzzle. Your best points per puzzle are kept.</p>
        <div class="row">
          {progress.bestPercent >= 70 && <Button variant="primary" onClick={onFinish}>Go to the Hands-on Lab</Button>}
          <Button onClick={() => { retake(day); setIndex(0); setValues({}); setLastAward(null); }}>Retake all puzzles</Button>
        </div>
      </div>
    );
  }

  const p = puzzles[index] as Puzzle;
  const a = progress.attemptState[p.id];
  const value = p.id in values ? values[p.id] : initialValue(p, seed);
  const solved = !!a?.correct;
  const revealed = !!a?.revealed;
  const wrongNow = !!a && !a.correct && !a.revealed && a.tries > 0;
  const locked = solved || revealed;
  const setValue = (v: unknown) => setValues((s) => ({ ...s, [p.id]: v }));

  const submit = () => {
    const correct = grade(p, value);
    setLastAward(answerPuzzle(day, p, correct));
  };
  const next = () => {
    setLastAward(null);
    setIndex(index + 1);
  };

  return (
    <div>
      <ProgressBar value={done} max={puzzles.length} label={`Attempt ${progress.attempt}: puzzle ${index + 1} of ${puzzles.length}`} />
      <section class={`card puzzle ${p.type === "boss" ? "puzzle-boss" : ""}`}>
        <div class="puzzle-meta">
          <Badge color={p.type === "boss" ? "red" : "blue"}>{TYPE_LABEL[p.type]}</Badge>
          <Badge>{p.points} pts</Badge>
          {progress.attempt > 1 && <Badge color="orange">Retake: half points</Badge>}
        </div>
        <h3 class="puzzle-prompt">{p.prompt}</h3>
        <PuzzleInput p={p} value={value} onChange={setValue} locked={locked} seed={seed} />

        {p.hint && !locked && (
          a?.hintsUsed ? (
            <Flashbar type="info"><strong>Hint:</strong> {p.hint}</Flashbar>
          ) : (
            <Button variant="link" onClick={() => useHint(day, p.id)}>Show a hint (costs {HINT_COST} points)</Button>
          )
        )}

        {solved && (
          <div class="feedback feedback-good">
            <Character id="cloudy" expression="happy" size={64} />
            <div>
              <strong>Correct!</strong> {lastAward !== null && <span>+{lastAward} points.</span>}
              <p>{p.explanation}</p>
            </div>
          </div>
        )}
        {revealed && (
          <div class="feedback">
            <Character id="cloudy" expression="thinking" size={64} />
            <div><strong>Answer revealed (no points this time).</strong><p>{p.explanation}</p></div>
          </div>
        )}
        {wrongNow && (
          <div class="feedback feedback-bad">
            <Character id="cloudy" expression="sad" size={64} />
            <div>
              <strong>Not quite.</strong> Try again for half points, or reveal the answer and the explanation.
            </div>
          </div>
        )}

        <div class="row">
          {!locked && (
            <Button variant="primary" disabled={!isComplete(p, value)} onClick={submit}>
              {wrongNow ? "Try again" : "Submit answer"}
            </Button>
          )}
          {wrongNow && <Button onClick={() => revealAnswer(day, p.id)}>Reveal answer</Button>}
          {locked && <Button variant="primary" onClick={next}>{index + 1 < puzzles.length ? "Next puzzle" : "See results"}</Button>}
        </div>
      </section>
    </div>
  );
}
