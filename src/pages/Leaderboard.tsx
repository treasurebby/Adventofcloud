import { useEffect, useState } from "preact/hooks";
import { snapshot, totals } from "../game";
import type { AppState } from "../store";
import { enqueueEvent, fetchBoard, flushQueue, progressCode, syncConfigured, type BoardRow } from "../sync";
import { Breadcrumbs } from "../ui/Breadcrumbs";
import { Button } from "../ui/Button";
import { Character } from "../characters";
import { Flashbar } from "../ui/Flashbar";

export function LeaderboardPage({ state }: { state: AppState }) {
  const tot = totals();
  const [board, setBoard] = useState<BoardRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [code, setCode] = useState<string | null>(null);

  useEffect(() => {
    void fetchBoard().then((r) => ("error" in r ? setError(r.error) : setBoard(r.rows)));
  }, []);

  const sync = async () => {
    if (state.admin) return setMsg("Admin preview never syncs.");
    if (!syncConfigured()) return setMsg("Sync is not set up yet by the organisers. Use the progress code below instead.");
    enqueueEvent("sync", snapshot(), {});
    const r = await flushQueue();
    setMsg(r.failed ? "Could not send right now. It will retry when you are back online." : "Sync sent, not confirmed. The leaderboard updates within a few minutes.");
  };

  const mineIdx = board?.findIndex(r => r.participantId === state.participantId) ?? -1;

  return (
    <div class="leaderboard">
      <Breadcrumbs items={[{ label: "Workshop", href: "#/" }, { label: "Leaderboard" }]} />
      <h1>Leaderboard</h1>
      <dl class="board-summary">
        <div><dt>Your rank</dt><dd>{mineIdx >= 0 ? `#${mineIdx + 1}` : board ? "Unranked" : "—"}</dd></div>
        <div><dt>Points</dt><dd>{tot.totalPoints.toLocaleString("en-GB")}</dd></div>
        <div><dt>Streak</dt><dd>{tot.streak}</dd></div>
        <div><dt>Lessons passed</dt><dd>{tot.daysPassed} / 12</dd></div>
        <div><dt>Badges</dt><dd>{tot.badges.length}</dd></div>
      </dl>
      <details class="profile-details">
        <summary>Sync or export progress{state.syncQueue.length > 0 && ` (${state.syncQueue.length} pending)`}</summary>
        <p class="small muted">Your stats are saved in this browser. Your rank comes from the shared leaderboard and may take a few minutes to update.</p>
        <div class="row">
          <Button variant="primary" onClick={sync}>Sync my progress</Button>
          <Button onClick={() => setCode(progressCode(state.participantId, state.days, tot.totalPoints, tot.streak))}>Export my progress code</Button>
        </div>
        {msg && <Flashbar type="info" onDismiss={() => setMsg(null)}>{msg}</Flashbar>}
        {code && (
          <div class="field">
            <label for="pcode">Your progress code. Send it to an organiser if sync does not work for you.</label>
            <textarea id="pcode" readOnly rows={3} value={code} onFocus={(e) => (e.target as HTMLTextAreaElement).select()} />
          </div>
        )}
      </details>

      <section aria-label="Workshop rankings">
        {!board && !error && <p role="status">Loading rankings…</p>}
        {(error || board?.length === 0) && (
          <div class="board-empty" role="status">
            <Character id="cloudy" expression={error ? "thinking" : "happy"} size={88} />
            <h2>{error ? "Rankings unavailable" : "No scores yet"}</h2>
            <p>{error ?? "Complete a lesson to earn your first points."}</p>
            <a href="#/">Back to lessons →</a>
          </div>
        )}
        {board && board.length > 0 && (
          <>
            <div class="board-heading">
              <h2>{board.length > 50 ? "Top 50" : "Rankings"}</h2>
              <span>{board.length} {board.length === 1 ? "builder" : "builders"}</span>
            </div>
            <div class="board-row board-labels" aria-hidden="true">
              <span>Rank</span><span>Builder</span><span>Streak</span><span>Lessons</span><span>Badges</span><span>Points</span>
            </div>
            <ol class="board-list">
              {board.map((r, i) => {
                if (i >= 50 && i !== mineIdx) return null;
                return (
                  <li key={r.participantId} value={i + 1} class={`board-row ${i === mineIdx ? "board-me" : ""}`}>
                    <strong class="board-rank">#{i + 1}</strong>
                    <span class="board-name">{r.name}{i === mineIdx && <b> (you)</b>}</span>
                    <div class="board-details">
                      <span>{r.streak}<span> streak</span></span>
                      <span>{r.daysPassed}<span> {r.daysPassed === 1 ? "lesson" : "lessons"}</span></span>
                      <span>{r.badgeCount}<span> {r.badgeCount === 1 ? "badge" : "badges"}</span></span>
                    </div>
                    <strong>{r.points.toLocaleString("en-GB")}<span class="sr-only"> points</span></strong>
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </section>
    </div>
  );
}
