import { useEffect, useState } from "preact/hooks";
import { snapshot, totals } from "../game";
import type { AppState } from "../store";
import { enqueueEvent, fetchBoard, flushQueue, progressCode, syncConfigured, type BoardRow } from "../sync";
import { Breadcrumbs } from "../ui/Breadcrumbs";
import { Button } from "../ui/Button";
import { Card } from "../ui/Cards";
import { Flashbar } from "../ui/Flashbar";
import { KeyValuePanel } from "../ui/KeyValuePanel";
import { Table } from "../ui/Table";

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

  const top = board?.slice(0, 50) ?? [];
  const mineIdx = board?.findIndex((r) => r.participantId === state.participantId) ?? -1;
  const row = (r: BoardRow, i: number) => [
    `${i + 1}`, r.participantId === state.participantId ? `${r.name} (you)` : r.name, `${r.points}`, `${r.streak}`, `${r.daysPassed}`, `${r.badgeCount}`,
  ];

  return (
    <div>
      <Breadcrumbs items={[{ label: "Workshop", href: "#/" }, { label: "Leaderboard" }]} />
      <h1>Leaderboard</h1>
      <Card>
        <h2>Your stats</h2>
        <KeyValuePanel items={[
          { label: "Points", value: tot.totalPoints },
          { label: "Streak", value: tot.streak },
          { label: "Days passed", value: tot.daysPassed },
          { label: "Badges", value: tot.badges.length },
          { label: "Waiting to send", value: state.syncQueue.length },
        ]} />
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
      </Card>
      <Card>
        <h2>Workshop rankings</h2>
        {error && <Flashbar type="info">{error} Showing your own stats only.</Flashbar>}
        {!error && !board && <p class="muted">Loading…</p>}
        {board && board.length === 0 && <p class="muted">No one is on the board yet. Be the first!</p>}
        {board && board.length > 0 && (
          <Table
            caption="Top 50"
            headers={["#", "Name", "Points", "Streak", "Days", "Badges"]}
            rows={[...top.map(row), ...(mineIdx >= 50 && board[mineIdx] ? [row(board[mineIdx] as BoardRow, mineIdx)] : [])]}
          />
        )}
      </Card>
    </div>
  );
}
