import { CONFIG } from "../config";
import type { Route } from "../router";
import type { DayStatus } from "../unlock";

const STATUS: Record<DayStatus, string> = {
  "locked-date": "Locked",
  "locked-prev": "Locked",
  available: "Available",
  "in-progress": "In progress",
  passed: "Passed",
};

export function SideNav({ statuses, route, open, onClose }: {
  statuses: Record<number, DayStatus>;
  route: Route;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <>
      {open && <div class="scrim" onClick={onClose} aria-hidden="true" />}
      <nav class={`sidenav ${open ? "sidenav-open" : ""}`} aria-label="Main">
        <a href="#/" onClick={onClose} aria-current={route.name === "home" ? "page" : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10 12 3l9 7v11h-7v-8h-4v8H3Z" /></svg>
          Home
        </a>
        <details open>
          <summary>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6Q9 3 2 4v15q7-1 10 2 3-3 10-2V4q-7-1-10 2v15" /></svg>
            Lessons
          </summary>
          {CONFIG.days.map((d) => {
            const status = statuses[d.day] ?? "locked-date";
            return (
              <a key={d.day} href={`#/day/${d.day}/story`} onClick={onClose}
                aria-current={route.name === "day" && route.day === d.day ? "page" : undefined}>
                <span class="lesson-number"><span class="sr-only">Day </span>{String(d.day).padStart(2, "0")}</span>
                {d.title}
                <svg class={`lesson-status status-${status}`} viewBox="0 0 24 24" role="img" aria-label={STATUS[status]}>
                  <title>{STATUS[status]}</title>
                  {status.startsWith("locked") ? <path d="M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3" />
                    : status === "passed" ? <path d="m3 12 6 6L21 6" />
                    : <><circle cx="12" cy="12" r="9" />{status === "in-progress" && <path d="M12 6v6l4 2" />}</>}
                </svg>
              </a>
            );
          })}
        </details>
      </nav>
    </>
  );
}
