// Organiser sync (Google Form), public leaderboard CSV, and progress codes (brief 9.5).
import { CONFIG } from "./config";
import { getState, setState, type DayProgress } from "./store";
import { hashHex } from "./shuffle";
import { now } from "./time";

export type SyncEvent = "register" | "pass" | "sync" | "day12_submit";
type FieldKey = keyof typeof CONFIG.googleForm.fields;

export function syncConfigured(): boolean {
  const f = CONFIG.googleForm;
  return !!f.formResponseUrl && !!f.fields.participantId && !!f.fields.event;
}

/** Build the form body. Unconfigured entry ids are skipped. */
export function buildBody(fields: Partial<Record<FieldKey, string>>): URLSearchParams {
  const body = new URLSearchParams();
  for (const [key, value] of Object.entries(fields) as [FieldKey, string][]) {
    const entry = CONFIG.googleForm.fields[key];
    if (entry) body.append(entry, value);
  }
  return body;
}

/** Queue an event. Admin preview sessions send nothing. Returns false when not queued. */
export function enqueueEvent(
  event: SyncEvent,
  snap: Record<string, string>,
  extra: Partial<Record<FieldKey, string>>,
): boolean {
  if (getState().admin) return false;
  const fields = { ...snap, ...extra, event };
  setState((s) => ({
    ...s,
    syncQueue: [...s.syncQueue, { id: `${event}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, fields, tries: 0 }],
  }));
  void flushQueue();
  return true;
}

let flushing = false;

/** Send queued events. no-cors hides the response, so a sent item is "sent, not confirmed". */
export async function flushQueue(fetchFn: typeof fetch = fetch): Promise<{ sent: number; failed: number }> {
  if (!syncConfigured() || flushing) return { sent: 0, failed: 0 };
  flushing = true;
  let sent = 0;
  let failed = 0;
  try {
    for (const item of getState().syncQueue) {
      try {
        await fetchFn(CONFIG.googleForm.formResponseUrl, {
          method: "POST",
          mode: "no-cors",
          body: buildBody(item.fields as Partial<Record<FieldKey, string>>),
        });
        sent++;
        setState((s) => ({ ...s, syncQueue: s.syncQueue.filter((q) => q.id !== item.id), lastSyncAt: now().toISOString() }));
      } catch {
        failed++;
        setState((s) => ({ ...s, syncQueue: s.syncQueue.map((q) => (q.id === item.id ? { ...q, tries: q.tries + 1 } : q)) }));
      }
    }
  } finally {
    flushing = false;
  }
  return { sent, failed };
}

if (typeof window !== "undefined") window.addEventListener("online", () => void flushQueue());

// ---------- Public leaderboard ----------

export interface BoardRow { participantId: string; name: string; points: number; streak: number; daysPassed: number; badgeCount: number; timestamp: number }

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim()));
}

const key = (h: string) => h.toLowerCase().replace(/[^a-z]/g, "");

/** Reads only public columns. matric and phone are never read, even if present. */
export function rowsFromCsv(text: string): BoardRow[] {
  const [header, ...body] = parseCsv(text);
  if (!header) return [];
  const idx = (names: string[]) => header.findIndex((h) => names.includes(key(h)));
  const col = {
    id: idx(["participantid"]), name: idx(["name", "displayname"]), points: idx(["points", "totalpoints"]),
    streak: idx(["streak"]), days: idx(["dayspassed"]), badges: idx(["badgecount", "badges"]), ts: idx(["timestamp", "lastactivity"]),
  };
  if (col.id < 0 || col.name < 0 || col.points < 0) return [];
  const num = (r: string[], i: number) => (i >= 0 ? Number(r[i]) || 0 : 0);
  const latest = new Map<string, BoardRow>();
  for (const r of body) {
    const row: BoardRow = {
      participantId: r[col.id] ?? "", name: r[col.name] ?? "", points: num(r, col.points), streak: num(r, col.streak),
      daysPassed: num(r, col.days), badgeCount: num(r, col.badges), timestamp: col.ts >= 0 ? Date.parse(r[col.ts] ?? "") || 0 : 0,
    };
    if (!row.participantId) continue;
    const prev = latest.get(row.participantId);
    if (!prev || row.timestamp >= prev.timestamp) latest.set(row.participantId, row);
  }
  return [...latest.values()].sort((a, b) => b.points - a.points || b.streak - a.streak || a.timestamp - b.timestamp);
}

export async function fetchBoard(fetchFn: typeof fetch = fetch): Promise<{ rows: BoardRow[] } | { error: string }> {
  if (!CONFIG.leaderboardCsvUrl) return { error: "The shared leaderboard has not been set up by the organisers yet." };
  try {
    const res = await fetchFn(CONFIG.leaderboardCsvUrl, { cache: "no-store" });
    if (!res.ok) return { error: `The shared leaderboard could not be loaded (status ${res.status}).` };
    return { rows: rowsFromCsv(await res.text()) };
  } catch {
    return { error: "The shared leaderboard could not be loaded. Check your internet connection." };
  }
}

// ---------- Progress code ----------

export function progressCode(participantId: string, days: Record<number, DayProgress | undefined>, points: number, streak: number): string {
  const passed = Object.entries(days).filter(([, d]) => d?.pass).map(([n]) => Number(n)).sort((a, b) => a - b);
  const core = { participantId, days: passed, points, streak };
  const checksum = hashHex(JSON.stringify(core));
  return btoa(JSON.stringify({ ...core, checksum }));
}

export function readProgressCode(code: string): { participantId: string; days: number[]; points: number; streak: number; valid: boolean } | null {
  try {
    const o = JSON.parse(atob(code.trim()));
    const core = { participantId: o.participantId, days: o.days, points: o.points, streak: o.streak };
    return { ...core, valid: hashHex(JSON.stringify(core)) === o.checksum };
  } catch {
    return null;
  }
}
