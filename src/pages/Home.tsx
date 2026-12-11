import { CONFIG } from "../config";
import { BADGES, computeBadges } from "../badges";
import { Character } from "../characters";
import { totals } from "../game";
import { useNow } from "../hooks";
import type { AppState } from "../store";
import type { DayStatus } from "../unlock";
import { nextUnlock } from "../unlock";
import { Badge, type BadgeColor } from "../ui/Badge";
import { Card, Cards } from "../ui/Cards";
import { Countdown } from "../ui/Countdown";
import { KeyValuePanel } from "../ui/KeyValuePanel";
import { Bubble } from "../rooms/Room";

const STATUS: Record<DayStatus, { text: string; color: BadgeColor }> = {
  "locked-date": { text: "Locked", color: "grey" },
  "locked-prev": { text: "Locked", color: "grey" },
  available: { text: "Available", color: "blue" },
  "in-progress": { text: "In progress", color: "orange" },
  passed: { text: "Passed", color: "green" },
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
          <p class="eyebrow">AWS Student Builder Group · Covenant University</p>
          <h1>Santa's <span class="brand-word">Cloud</span> Workshop</h1>
          <p>The North Pole is moving to the cloud, and Santa needs builders. Each day a new room opens with a problem only AWS can solve.</p>
          {upcoming && <Countdown to={upcoming.at} prefix={`Day ${upcoming.day} unlocks in`} />}
        </div>
        <Character id="cloudy" expression="happy" size={120} />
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
            <a href={`#/day/${d.day}/story`} class={`day-card status-${st}`} key={d.day} style={{ borderTopColor: `var(--cat-${d.themeCategory})` }}>
              <span class="day-num">Day {d.day}</span>
              <strong>{d.title}</strong>
              <span class="muted small">{new Date(d.unlockAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", timeZone: CONFIG.timezone })}</span>
              <Badge color={STATUS[st].color}>{STATUS[st].text}</Badge>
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
