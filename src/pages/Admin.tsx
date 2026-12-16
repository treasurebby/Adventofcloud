import { useEffect, useState } from "preact/hooks";
import { CONFIG } from "../config";
import { getContent } from "../content";
import { useNow } from "../hooks";
import { passcodeMatches } from "../passcode";
import { setState, type AppState } from "../store";
import { fetchBoard, readProgressCode, syncConfigured, type BoardRow } from "../sync";
import { formatCountdown } from "../time";
import { Badge } from "../ui/Badge";
import { Breadcrumbs } from "../ui/Breadcrumbs";
import { Button } from "../ui/Button";
import { Card } from "../ui/Cards";
import { Flashbar } from "../ui/Flashbar";
import { Table } from "../ui/Table";

const DAY_MS = 24 * 60 * 60 * 1000;
const INACTIVE_MS = 2 * DAY_MS;

export function setAdmin(on: boolean): void {
  setState((s) => ({ ...s, admin: on }));
}

function lagosTime(ms: number): string {
  return new Date(ms).toLocaleString("en-GB", {
    timeZone: CONFIG.timezone, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  });
}

/** What a learner sees for a day right now, from the schedule alone. */
export function scheduleStatus(day: number, nowMs: number): { label: string; color: "green" | "orange" | "grey" | "red" } {
  const d = CONFIG.days.find((x) => x.day === day);
  if (!d) return { label: "Unknown", color: "grey" };
  const open = Date.parse(d.unlockAt);
  if (nowMs < open) return { label: `Opens in ${formatCountdown(open - nowMs)}`, color: "grey" };
  if (d.closesAt && nowMs > Date.parse(d.closesAt)) return { label: "Closed", color: "red" };
  if (d.closesAt || nowMs < open + DAY_MS) return { label: "Open, on time", color: "green" };
  return { label: "Open, late only", color: "orange" };
}

/** How many learners have passed at least n days, for n = 1..12. */
export function funnel(rows: BoardRow[]): number[] {
  return CONFIG.days.map((d) => rows.filter((r) => r.daysPassed >= d.day).length);
}

function Login() {
  const [code, setCode] = useState("");
  const [wrong, setWrong] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <Card>
      <form onSubmit={(e) => { e.preventDefault(); setBusy(true); passcodeMatches(code).then((ok) => { setWrong(!ok); if (ok) setAdmin(true); }, () => setWrong(true)).finally(() => setBusy(false)); }}>
        <p>For the executive team only. Opens the dashboard and lets you preview every lesson. Nothing you do in executive mode scores or reaches the leaderboard.</p>
        <div class="field">
          <label for="pass">Executive passcode</label>
          <input id="pass" type="password" autocomplete="off" value={code} onInput={(e) => setCode((e.target as HTMLInputElement).value)} />
        </div>
        {wrong && <p class="bad">That passcode is not right.</p>}
        <Button variant="primary" type="submit" disabled={busy}>{busy ? "Checking…" : "Open dashboard"}</Button>
      </form>
    </Card>
  );
}

function CodeChecker() {
  const [input, setInput] = useState("");
  const result = input.trim() ? readProgressCode(input.trim()) : null;
  return (
    <Card>
      <h2>Check a progress code</h2>
      <p class="muted">If a learner's sync failed, they can send you the code from their Leaderboard page.</p>
      <div class="field">
        <label for="pcode">Progress code</label>
        <input id="pcode" value={input} onInput={(e) => setInput((e.target as HTMLInputElement).value)} />
      </div>
      {result && (result.valid ? (
        <p class="ok">Valid. Days passed: {result.days.join(", ") || "none"}. Points: {result.points}. Streak: {result.streak}.</p>
      ) : (
        <p class="bad">This code has been edited or mistyped. Do not accept it.</p>
      ))}
    </Card>
  );
}

function Dashboard() {
  const t = useNow(30000);
  const [rows, setRows] = useState<BoardRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = () => {
    setError(null);
    void fetchBoard().then((r) => ("error" in r ? setError(r.error) : setRows(r.rows)));
  };
  useEffect(load, []);

  const board = rows ?? [];
  const opened = CONFIG.days.filter((d) => t >= Date.parse(d.unlockAt)).length;
  const counts = funnel(board);
  const maxCount = Math.max(1, ...counts);
  const inactive = board.filter((r) => r.daysPassed < opened && r.timestamp > 0 && t - r.timestamp > INACTIVE_MS);
  const best = board.reduce((m, r) => Math.max(m, r.streak), 0);
  const avg = board.length ? Math.round(board.reduce((s, r) => s + r.points, 0) / board.length) : 0;

  const soon = CONFIG.days.filter((d) => Date.parse(d.unlockAt) - t < 2 * DAY_MS && !getContent(d.day));
  const checks: [boolean, string][] = [
    [syncConfigured(), "Google Form sync is set up (config.ts → googleForm)"],
    [Boolean(CONFIG.leaderboardCsvUrl), "Public leaderboard CSV is set (config.ts → leaderboardCsvUrl)"],
    [/^[0-9a-f]{64}$/.test(CONFIG.adminPasscodeSha256), "Executive passcode set in .env (npm run exec-setup)"],
    [soon.length === 0, soon.length ? `Content missing for Day ${soon.map((d) => d.day).join(", ")} (opens within 48 hours)` : "Content ready for every lesson opening in the next 48 hours"],
  ];

  return (
    <>
      <div class="dash-head">
        <div>
          <h1>Executive dashboard</h1>
        </div>
        <div class="row">
          <Button onClick={load}>Refresh data</Button>
          {CONFIG.organiserSheetUrl && <a class="btn" href={CONFIG.organiserSheetUrl} target="_blank" rel="noopener">Open organiser sheet</a>}
          <Button variant="primary" onClick={() => setAdmin(false)}>Sign out</Button>
        </div>
      </div>

      {error && <Flashbar type="info">{error}</Flashbar>}

      <div class="stat-grid">
        <div class="stat"><div class="stat-value">{board.length}</div><div class="stat-label">Learners on the board</div></div>
        <div class="stat"><div class="stat-value">{opened}/12</div><div class="stat-label">Lessons open</div></div>
        <div class="stat"><div class="stat-value">{avg}</div><div class="stat-label">Average points</div></div>
        <div class="stat"><div class="stat-value">{best}</div><div class="stat-label">Longest streak</div></div>
      </div>

      <Card>
        <h2>Launch checklist</h2>
        <ul class="checklist">
          {checks.map(([ok, text]) => <li key={text}><span class={ok ? "ok" : "bad"} aria-hidden="true">{ok ? "✓" : "✗"}</span><span>{ok ? "" : <span class="sr-only">Not done: </span>}{text}</span></li>)}
        </ul>
      </Card>

      <h2>Schedule and preview</h2>
      <Table
        caption="Every lesson, when it opens (Lagos time) and whether its content is written"
        headers={["Day", "Lesson", "Opens", "Now", "Content", ""]}
        rows={CONFIG.days.map((d) => {
          const s = scheduleStatus(d.day, t);
          return [
            d.day, d.title, lagosTime(Date.parse(d.unlockAt)),
            <Badge color={s.color}>{s.label}</Badge>,
            getContent(d.day) ? <Badge color="green">Ready</Badge> : <Badge color="red">Placeholder</Badge>,
            <a href={`#/day/${d.day}/story`}>Preview</a>,
          ];
        })}
      />

      <Card>
        <h2>How far learners got</h2>
        <p class="muted">Learners who have passed at least this many days. A sharp drop shows where people stall.</p>
        {board.length === 0 ? <p class="muted">No leaderboard data yet. It appears once the leaderboard CSV is set and learners start syncing.</p> : (
          <ol class="bars">
            {counts.map((c, i) => (
              <li class="bar" key={i}>
                <span>Day {i + 1}+</span>
                <span class="bar-track"><span class="bar-fill" style={{ width: `${(c / maxCount) * 100}%`, display: "block" }} /></span>
                <span class="bar-num">{c}</span>
              </li>
            ))}
          </ol>
        )}
      </Card>

      <Card>
        <h2>Needs a nudge</h2>
        <p class="muted">Behind on open lessons and no activity for 2 days. Display names only. Use your private sheet for contact details.</p>
        {inactive.length === 0 ? <p class="muted">Nobody to nudge right now.</p> : (
          <ul>{inactive.map((r) => <li key={r.participantId}>{r.name}: {r.daysPassed} of {opened} lessons, last active {lagosTime(r.timestamp)}</li>)}</ul>
        )}
      </Card>

      {board.length > 0 && (
        <>
          <h2>Top 10</h2>
          <Table caption="Top 10 by points" headers={["#", "Name", "Points", "Streak", "Days"]}
            rows={board.slice(0, 10).map((r, i) => [i + 1, r.name, r.points, r.streak, r.daysPassed])} />
        </>
      )}

      <CodeChecker />
    </>
  );
}

export function AdminPage({ state }: { state: AppState }) {
  return (
    <div>
      <Breadcrumbs items={[{ label: "Workshop", href: "#/" }, { label: "Executive dashboard" }]} />
      {state.admin ? <Dashboard /> : (<><h1>Executive dashboard</h1><Login /></>)}
    </div>
  );
}
