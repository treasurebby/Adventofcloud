import { CONFIG } from "../config";
import { getState, logOut } from "../store";
import type { DayStatus } from "../unlock";

const ICON: Record<DayStatus, { glyph: string; label: string }> = {
  "locked-date": { glyph: "🔒", label: "locked" },
  "locked-prev": { glyph: "🔒", label: "locked" },
  available: { glyph: "○", label: "available" },
  "in-progress": { glyph: "◐", label: "in progress" },
  passed: { glyph: "✓", label: "passed" },
};

export function SideNav({ statuses, activeDay, open, onClose }: {
  statuses: Record<number, DayStatus>;
  activeDay?: number;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <>
      {open && <div class="scrim" onClick={onClose} aria-hidden="true" />}
      <nav class={`sidenav ${open ? "sidenav-open" : ""}`} aria-label="Rooms">
        <div class="sidenav-head">
          <a href="#/" onClick={onClose}>Santa's Cloud Workshop</a>
        </div>
        <ul>
          {CONFIG.days.map((d) => {
            const st = statuses[d.day] ?? "locked-date";
            const icon = ICON[st];
            return (
              <li key={d.day}>
                <a
                  href={`#/day/${d.day}/story`}
                  onClick={onClose}
                  class={`sidenav-item status-${st} ${activeDay === d.day ? "sidenav-active" : ""}`}
                  aria-current={activeDay === d.day ? "page" : undefined}
                >
                  <span class="sidenav-icon" aria-label={icon.label} role="img">{icon.glyph}</span>
                  <span class="sidenav-dot" style={{ background: `var(--cat-${d.themeCategory})` }} aria-hidden="true" />
                  <span>Day {d.day}: {d.title}</span>
                </a>
              </li>
            );
          })}
        </ul>
        <div class="sidenav-foot">
          <a href="#/profile" onClick={onClose}>My profile</a>
          <a href="#/leaderboard" onClick={onClose}>Leaderboard</a>
          {getState().profile && !getState().admin && <a href="#/register" onClick={() => { logOut(); onClose(); }}>Log out</a>}
        </div>
      </nav>
    </>
  );
}
