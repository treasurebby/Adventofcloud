import { CONFIG } from "../config";
import { BADGES, computeBadges } from "../badges";
import { Character } from "../characters";
import { totals } from "../game";
import { useNow } from "../hooks";
import type { AppState } from "../store";
import type { DayStatus } from "../unlock";
import { nextUnlock } from "../unlock";
import { Card, Cards } from "../ui/Cards";
import { KeyValuePanel } from "../ui/KeyValuePanel";
import { Bubble } from "../rooms/Room";

const STATUS: Record<DayStatus, { text: string }> = {
  "locked-date": { text: "Locked" },
  "locked-prev": { text: "Locked" },
  available: { text: "Available" },
  "in-progress": { text: "In progress" },
  passed: { text: "Passed" },
};

export function HomePage({ state, statuses }: { state: AppState; statuses: Record<number, DayStatus> }) {
  const t = useNow(1000);
  const tot = totals(t);
  const upcoming = nextUnlock(t);
  const earned = new Set(computeBadges(state.days).map((b) => b.id));
  return (
    <div>
      <section class="hero">
        <div class="hero-text">
          <p class="eyebrow">CU · AWS Student Builder Group</p>
          <h1 class="hero-title">Santa's<br /><span class="brand-word">Cloud Workshop</span></h1>
          <p class="hero-lead">The North Pole is moving to the cloud, and Santa needs builders. Each day a new room opens with a problem only AWS can solve.</p>
          {upcoming && <HeroCountdown day={upcoming.day} at={upcoming.at} />}
        </div>
        <Character id="cloudy" expression="happy" size={150} />
      </section>
      <Bubble text={`Welcome${state.profile ? `, ${state.profile.name}` : ""}! Finish each room on its own day to grow your streak and multiply your points.`} />
      <Card>
        <KeyValuePanel items={[
          { label: "Points", value: tot.totalPoints },
          { label: "On-time streak", value: tot.streak },
          { label: "Days passed", value: `${tot.daysPassed} / 12` },
          { label: "Badges", value: tot.badges.length },
        ]} />
      </Card>
      <h2>Rooms</h2>
      <Cards min={220}>
        {CONFIG.days.map((d) => {
          const st = statuses[d.day] ?? "locked-date";
          return (
            <a href={`#/day/${d.day}/story`} class={`day-card status-${st}`} key={d.day} style={{ "--day-color": `var(--cat-${d.themeCategory})` }}>
              <span class="day-top">
                <span class="day-big"><span class="sr-only">Day </span>{String(d.day).padStart(2, "0")}</span>
                <span class="day-date">{new Date(d.unlockAt).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: CONFIG.timezone })}</span>
              </span>
              <strong class="day-title">{d.title}</strong>
              <span class="day-status"><i aria-hidden="true" />{STATUS[st].text}</span>
            </a>
          );
        })}
      </Cards>
      <h2>Badges</h2>
      <div class="badge-grid">
        {BADGES.map((b) => (
          <div class={`badge-tile ${earned.has(b.id) ? "" : "badge-locked"}`} key={b.id}>
            <Character id={b.character} expression={earned.has(b.id) ? "celebrating" : "thinking"} size={64} />
            <strong>{b.name}</strong>
            <span class="muted small">{b.description}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function HeroCountdown({ day, at }: { day: number; at: number }) {
  const left = Math.max(0, at - useNow(1000));
  const s = Math.floor(left / 1000);
  const parts: [number, string][] = [[Math.floor(s / 86400), "days"], [Math.floor(s / 3600) % 24, "hrs"], [Math.floor(s / 60) % 60, "min"], [s % 60, "sec"]];
  return (
    <div class="hero-count">
      <p class="eyebrow">Day {String(day).padStart(2, "0")} unlocks in</p>
      <div class="count-tiles" role="timer">
        {parts.map(([n, unit]) => (
          <span class="count-tile" key={unit}><b>{String(n).padStart(2, "0")}</b><small>{unit}</small></span>
        ))}
      </div>
    </div>
  );
}
