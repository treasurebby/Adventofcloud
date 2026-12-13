// The one state store. Persisted to localStorage with a schema version and safe parsing.

export const SCHEMA_VERSION = 1;
const KEY = "advent-of-cloud:v1";

export type Track = "A" | "B";

export interface PuzzleAttempt {
  tries: number;
  correct: boolean;
  /** Correct on the first try of this attempt (counts toward the pass percentage). */
  firstTryCorrect: boolean;
  hintsUsed: number;
  /** Learner gave up and asked to see the answer: no points for this puzzle in this attempt. */
  revealed?: boolean;
}

export interface LabState {
  track: Track;
  inputs: Record<string, string>;
  cleanup: number[];
  surprised: string;
  trackB: Record<string, string>;
}

export interface PassRecord {
  at: string;
  streak: number;
  onTime: boolean;
  attempt: number;
  percent: number;
  hintsUsed: number;
  track: Track;
}

export interface DayProgress {
  visited: string[];
  attempt: number;
  attemptState: Record<string, PuzzleAttempt>;
  best: Record<string, number>;
  bestPercent: number;
  hintsTotal: number;
  lab: LabState;
  pass?: PassRecord;
}

export interface Profile { name: string; matric: string; phone: string; consentAt: string }

export interface SyncItem { id: string; fields: Record<string, string>; tries: number }

export interface AppState {
  version: number;
  participantId: string;
  profile?: Profile;
  days: Record<number, DayProgress>;
  badgesSeen: string[];
  admin: boolean;
  syncQueue: SyncItem[];
  lastSyncAt?: string;
}

export function emptyDay(): DayProgress {
  return {
    visited: [],
    attempt: 1,
    attemptState: {},
    best: {},
    bestPercent: 0,
    hintsTotal: 0,
    lab: { track: "A", inputs: {}, cleanup: [], surprised: "", trackB: {} },
  };
}

function uuid(): string {
  const c = globalThis.crypto;
  if (c && "randomUUID" in c) return c.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (ch) => {
    const r = (Math.random() * 16) | 0;
    return (ch === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export function freshState(): AppState {
  return { version: SCHEMA_VERSION, participantId: uuid(), days: {}, badgesSeen: [], admin: false, syncQueue: [] };
}

/** Parse saved JSON; anything malformed or from an unknown version starts fresh but keeps the participantId. */
export function parseState(raw: string | null): AppState {
  if (!raw) return freshState();
  try {
    const data = JSON.parse(raw) as Partial<AppState>;
    if (!data || typeof data !== "object" || typeof data.participantId !== "string") return freshState();
    const base = freshState();
    if (data.version !== SCHEMA_VERSION) return { ...base, participantId: data.participantId };
    return {
      ...base,
      ...data,
      days: data.days && typeof data.days === "object" ? data.days : {},
      badgesSeen: Array.isArray(data.badgesSeen) ? data.badgesSeen : [],
      syncQueue: Array.isArray(data.syncQueue) ? data.syncQueue : [],
      admin: data.admin === true,
    };
  } catch {
    return freshState();
  }
}

type Listener = () => void;

function storage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

let state: AppState = parseState(storage()?.getItem(KEY) ?? null);
/** Admin preview progress lives in memory only: it never touches real points. */
let preview: Record<number, DayProgress> = {};
const listeners = new Set<Listener>();

function persist(): void {
  try {
    storage()?.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: keep running in memory */
  }
}

export function getState(): AppState {
  return state;
}

export function setState(update: (s: AppState) => AppState): void {
  state = update(state);
  persist();
  listeners.forEach((l) => l());
}

export function subscribe(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Progress for a day, from the preview sandbox when admin mode is on. */
export function getDay(day: number): DayProgress {
  const src = state.admin ? preview : state.days;
  return src[day] ?? emptyDay();
}

export function setDay(day: number, update: (d: DayProgress) => DayProgress): void {
  if (state.admin) {
    preview = { ...preview, [day]: update(getDay(day)) };
    listeners.forEach((l) => l());
    return;
  }
  setState((s) => ({ ...s, days: { ...s.days, [day]: update(s.days[day] ?? emptyDay()) } }));
}

/** Tests only. */
export function resetStore(next: AppState = freshState()): void {
  state = next;
  preview = {};
}

const BACKUP_PREFIX = "AOC1-";

/** A personal backup code: the participant's id, profile and progress, so they can move to another phone or browser. */
export function backupCode(s: AppState): string {
  const data = { participantId: s.participantId, profile: s.profile, days: s.days, badgesSeen: s.badgesSeen };
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return BACKUP_PREFIX + btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Reads a backup code. Returns null if it is not one. Executive mode and the sync queue are never restored. */
export function readBackupCode(code: string): AppState | null {
  const text = code.replace(/\s+/g, "");
  if (!text.startsWith(BACKUP_PREFIX)) return null;
  try {
    const b64 = text.slice(BACKUP_PREFIX.length).replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64);
    const json = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
    const data = JSON.parse(json) as Partial<AppState>;
    if (!data || typeof data.participantId !== "string" || !data.profile?.name) return null;
    const s = parseState(JSON.stringify({ ...data, version: SCHEMA_VERSION, admin: false, syncQueue: [] }));
    return s.participantId === data.participantId ? s : null;
  } catch {
    return null;
  }
}

// Signed-out accounts on this browser, keyed by matric number, so "Log in" with the matric brings everything back.
const ACCOUNTS_KEY = "advent-of-cloud:accounts";

function matricKey(matric: string): string {
  return matric.trim().toUpperCase();
}

function savedAccounts(): Record<string, string> {
  try {
    const o = JSON.parse(storage()?.getItem(ACCOUNTS_KEY) ?? "{}");
    return o && typeof o === "object" ? o : {};
  } catch {
    return {};
  }
}

function writeAccounts(a: Record<string, string>): void {
  try { storage()?.setItem(ACCOUNTS_KEY, JSON.stringify(a)); } catch { /* blocked storage */ }
}

/** Log out: keep this player's progress on this browser under their matric number, then show the sign-up page. */
export function logOut(): void {
  const s = getState();
  if (s.profile?.matric) {
    const a = savedAccounts();
    a[matricKey(s.profile.matric)] = JSON.stringify({ ...s, admin: false });
    writeAccounts(a);
  }
  setState(() => freshState());
}

/** Log back in on this browser with a matric number. Returns false if no one with it logged out here. */
export function logIn(matric: string): boolean {
  const key = matricKey(matric);
  const a = savedAccounts();
  if (!key || !a[key]) return false;
  const s = parseState(a[key]);
  delete a[key];
  writeAccounts(a);
  setState(() => ({ ...s, admin: false }));
  return true;
}
