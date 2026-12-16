import { useState } from "preact/hooks";
import { BADGES } from "../badges";
import { Character } from "../characters";
import { CONFIG } from "../config";
import { pointsForDay, totals } from "../game";
import { profileStats } from "../stats";
import { now } from "../time";
import { backupCode, type AppState, type DayProgress } from "../store";
import { BackupCard } from "../ui/BackupCard";
import type { DayStatus } from "../unlock";
import { Breadcrumbs } from "../ui/Breadcrumbs";
import { ShareCard } from "../ui/ShareCard";

const siteUrl = () => location.href.split("#")[0] ?? "";

function roomStatus(st: DayStatus, d: DayProgress | undefined, unlockAt: string): string {
  if (d?.pass) return d.pass.onTime ? "Passed on time" : "Passed late";
  if (Date.parse(unlockAt) > now().getTime()) return "Not open yet";
  if (st === "locked-date") return "Not open yet";
  if (st === "locked-prev") return "Finish the day before";
  if (d && (d.visited.length || Object.keys(d.attemptState).length)) return "In progress";
  return "Not started";
}

export function ProfilePage({ state, statuses }: { state: AppState; statuses: Record<number, DayStatus> }) {
  const name = state.profile?.name ?? "Builder";
  const tot = totals();
  const st = profileStats(state.days);
  const earned = new Set(tot.badges.map(b => b.id));
  const [section, setSection] = useState("Lessons");
  const joined = state.profile?.consentAt
    ? new Date(state.profile.consentAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: CONFIG.timezone })
    : "";
  const progressCaption = `${tot.daysPassed} of 12 lessons done in Advent of Cloud 2026, with ${tot.totalPoints} points so far. Built by the AWS Student Builder Group, Covenant University. ${CONFIG.hashtag} ${siteUrl()}`;

  return (
    <div class="profile">
      <Breadcrumbs items={[{ label: "Workshop", href: "#/" }, { label: "My profile" }]} />
      <section class="profile-head">
        <Character id="cloudy" expression={tot.daysPassed ? "celebrating" : "happy"} size={80} />
        <div>
          <h1>{name}</h1>
          <p class="muted small">{joined ? `Joined ${joined}` : "Progress saved in this browser"}</p>
        </div>
      </section>

      <div class="stat-grid">
        <div class="stat"><div class="stat-value">{tot.totalPoints}</div><div class="stat-label">Points</div></div>
        <div class="stat"><div class="stat-value">{tot.daysPassed}<span class="stat-of"> / 12</span></div><div class="stat-label">Lessons passed</div></div>
        <div class="stat"><div class="stat-value">{tot.streak}</div><div class="stat-label">On-time streak</div></div>
        <div class="stat"><div class="stat-value">{earned.size}<span class="stat-of"> / {BADGES.length}</span></div><div class="stat-label">Badges</div></div>
      </div>

      <details class="profile-details">
        <summary>Performance details</summary>
        <dl class="kv">
          <div><dt>Best streak</dt><dd>{st.bestStreak}</dd></div>
          <div class="kv-item"><dt>Average puzzle score</dt><dd>{st.passed ? `${st.averagePercent}%` : "—"}</dd></div>
          <div class="kv-item"><dt>On time / late</dt><dd>{st.onTime} on time, {st.late} late</dd></div>
          <div class="kv-item"><dt>First-try passes</dt><dd>{st.firstTryPasses}</dd></div>
          <div class="kv-item"><dt>Hints used</dt><dd>{st.hintsUsed}</dd></div>
          <div class="kv-item"><dt>AWS account labs</dt><dd>{st.labTrackA}</dd></div>
        </dl>
      </details>
      {tot.daysPassed > 0 && (
        <ShareCard
          character="cloudy"
          label="Share my progress"
          filename={`advent-of-cloud-progress-${tot.daysPassed}.png`}
          caption={progressCaption}
          spec={{
            kicker: "My Advent of Cloud so far",
            title: `${tot.daysPassed} of 12 lessons`,
            body: tot.daysPassed === 12 ? "Every lesson passed. Ready for the new year." : "Learning AWS one lesson a day with the AWS Student Builder Group.",
            figures: [[String(tot.totalPoints), "points"], [String(st.bestStreak), "best streak"], [String(earned.size), "badges"]],
            name,
          }}
        />
      )}

      <nav class="profile-sections" aria-label="Profile sections">
        {["Lessons", "Badges", "Backup"].map(label => (
          <button key={label} type="button" aria-pressed={section === label} onClick={() => setSection(label)}>{label}</button>
        ))}
      </nav>

      {section === "Backup" && <BackupCard code={backupCode(state)} />}
      {section === "Lessons" && (
        <div class="profile-lessons">
          {CONFIG.days.map(c => {
            const d = state.days[c.day];
            return (
              <a class="profile-lesson" key={c.day} href={`#/day/${c.day}/story`}>
                <span class="room-art" data-room={c.day} aria-hidden="true" />
                <div>
                  <span class="small muted">Day {c.day}</span>
                  <strong>{c.title}</strong>
                </div>
                <div class="lesson-result">
                  <span class={d?.pass ? "ok" : ""}>{roomStatus(statuses[c.day] ?? "locked-date", d, c.unlockAt)}</span>
                  {d && <span class="muted small">Best {d.bestPercent}% · {d.pass ? pointsForDay(c.day, d) : 0} points · {d.hintsTotal} hints</span>}
                </div>
              </a>
            );
          })}
        </div>
      )}

      {section === "Badges" && (
        <div class="badge-grid badge-grid-wide">
          {BADGES.map((b) => {
            const has = earned.has(b.id);
            return (
              <div class={`badge-tile ${has ? "" : "badge-locked"}`} key={b.id}>
                <Character id={b.character} expression={has ? "celebrating" : "thinking"} size={72} />
                <strong>{b.name}</strong>
                <span class="muted small">{b.description}</span>
                {!has && <span class="small">Not earned yet</span>}
                {has && (
                  <ShareCard
                    character={b.character}
                    label="Share badge"
                    filename={`advent-of-cloud-${b.id}.png`}
                    caption={`I earned the ${b.name} badge in Advent of Cloud 2026, a 12-day AWS challenge by the AWS Student Builder Group, Covenant University. ${CONFIG.hashtag} ${siteUrl()}`}
                    spec={{ kicker: "Badge earned", title: b.name, body: b.description, name }}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
