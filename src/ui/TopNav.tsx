import { CONFIG } from "../config";
import type { AppState } from "../store";

export function TopNav({ state, points, streak, onMenu }: { state: AppState; points: number; streak: number; onMenu?: () => void }) {
  return (
    <header class="topnav">
      {onMenu && <button type="button" class="topnav-menu" aria-label="Open navigation" onClick={onMenu}>☰</button>}
      <a href="#/" class="topnav-brand">
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path d="M6 18 Q1 18 2 13 Q3 9 7 10 Q8 5 13 5 Q18 5 19 10 Q23 10 22 14 Q21 18 17 18 Z" fill="var(--color-brand)" />
        </svg>
        <span class="topnav-title">
          <b>Advent of Cloud <span class="topnav-year">2026</span></b>
          <span class="topnav-sub">AWS Student Builder Group, Covenant University</span>
        </span>
      </a>
      <div class="topnav-snow" aria-hidden="true" />
      <nav class="topnav-right" aria-label="Account">
        {state.admin ? <a href={`#/${CONFIG.adminPath}`} class="topnav-admin">EXEC</a> : state.profile && (
          <>
            <span class="topnav-stat" title="Points">★ {points}</span>
            <span class="topnav-stat" title="On-time streak">🔥 {streak}</span>
          </>
        )}
        <a href="#/leaderboard" class="topnav-link">Leaderboard</a>
        {state.profile && <a href="#/profile" class="topnav-user" title="My profile">{state.profile.name}</a>}
      </nav>
    </header>
  );
}
