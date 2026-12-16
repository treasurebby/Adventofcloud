import { CONFIG } from "../config";
import { Character } from "../characters";
import { logOut, type AppState } from "../store";

export function TopNav({ state, points, streak, signingUp, onMenu }: { state: AppState; points: number; streak: number; signingUp: boolean; onMenu?: () => void }) {
  return (
    <header class="topnav">
      {onMenu && <button type="button" class="topnav-menu" aria-label="Open navigation" onClick={onMenu}>☰</button>}
      <a href="#/" class="topnav-brand">
        <span class="topnav-cloudy" aria-hidden="true"><Character id="cloudy" expression="happy" size={48} /></span>
        <span class="topnav-title">
          <b>Advent of Cloud <span class="topnav-year">2026</span></b>
          <span class="topnav-sub">AWS Student Builder Group, Covenant University</span>
        </span>
      </a>
      <nav class="topnav-right" aria-label="Account">
        {state.admin ? <a href={`#/${CONFIG.adminPath}`} class="topnav-admin">EXEC</a> : state.profile && (
          <>
            <span class="topnav-stat" title="Points">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5 1.2-7-5-5 7-1Z" /></svg>
              <span class="sr-only">Points </span>{points}
            </span>
            <span class="topnav-stat" title="On-time streak">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22a8 8 0 0 1-8-8c0-3 1.5-5 3-6.5 0 2 1 3 2 3.5 3-3 3-6 2-9 5 3 9 8 9 12a8 8 0 0 1-8 8Z" /></svg>
              <span class="sr-only">On-time streak </span>{streak}
            </span>
          </>
        )}
        {state.profile || state.admin ? (
          <>
            <button type="button" class="topnav-user" popovertarget="account-menu" aria-label={`Account, ${state.profile?.name ?? "Admin"}`}>
              <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
                <path fill="currentColor" fill-rule="evenodd" d="M1 1h18v18h-2a7 7 0 0 0-14 0H1ZM10 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8" />
              </svg>
              <span>{state.profile?.name ?? "Admin"}</span>
            </button>
            <div id="account-menu" popover="auto" onClick={(e) => e.currentTarget.hidePopover()}>
              <a href="#/profile">My profile</a>
              <a href="#/leaderboard">Leaderboard</a>
              {state.profile && !state.admin && <a href="#/" onClick={logOut}>Log out</a>}
            </div>
          </>
        ) : (
          <a class="account-switch" href={signingUp ? "#/" : "#/register"}>{signingUp ? "Sign in" : "Sign up"}</a>
        )}
      </nav>
    </header>
  );
}
