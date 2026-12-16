import { BADGES, computeBadges } from "../badges";
import { Character } from "../characters";
import { CONFIG } from "../config";
import { pointsForDay, totals } from "../game";
import { profileStats } from "../stats";
import { now } from "../time";
import { backupCode, type AppState, type DayProgress } from "../store";
import { BackupCard } from "../ui/BackupCard";
import { SignOutCard } from "../ui/SignOutCard";
import type { DayStatus } from "../unlock";
import { Breadcrumbs } from "../ui/Breadcrumbs";
import { Card } from "../ui/Cards";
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
  const earned = new Set(computeBadges(state.days).map((b) => b.id));
  const joined = state.profile?.consentAt
    ? new Date(state.profile.consentAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: CONFIG.timezone })
    : "";
  const progressCaption = `${tot.daysPassed} of 12 rooms done in Advent of Cloud 2026, with ${tot.totalPoints} points so far. Built by the AWS Student Builder Group, Covenant University. ${CONFIG.hashtag} ${siteUrl()}`;

  return (
    <div>
      <Breadcrumbs items={[{ label: "Workshop", href: "#/" }, { label: "My profile" }]} />
      <section class="profile-head">
        <Character id="cloudy" expression={tot.daysPassed ? "celebrating" : "happy"} size={96} />
        <div>
          <h1>{name}</h1>
          <p class="muted">{joined ? `Joined the workshop on ${joined}.` : "Your progress lives in this browser."} Only your display name appears on the leaderboard and share cards.</p>
        </div>
      </section>

      <div class="stat-grid">
        <div class="stat"><div class="stat-value">{tot.totalPoints}</div><div class="stat-label">Points</div></div>
        <div class="stat"><div class="stat-value">{tot.daysPassed}<span class="stat-of"> / 12</span></div><div class="stat-label">Rooms passed</div></div>
        <div class="stat"><div class="stat-value">{tot.streak}</div><div class="stat-label">Current on-time streak (best {st.bestStreak})</div></div>
        <div class="stat"><div class="stat-value">{earned.size}<span class="stat-of"> / {BADGES.length}</span></div><div class="stat-label">Badges</div></div>
      </div>

      <Card>
        <h2 class="card-title">How you play</h2>
        <dl class="kv">
          <div class="kv-item"><dt>Average puzzle score</dt><dd>{st.passed ? `${st.averagePercent}%` : "Pass a room to see this"}</dd></div>
          <div class="kv-item"><dt>On time / late</dt><dd>{st.onTime} on time, {st.late} late</dd></div>
          <div class="kv-item"><dt>Passed on the first attempt</dt><dd>{st.firstTryPasses}</dd></div>
          <div class="kv-item"><dt>Hints used</dt><dd>{st.hintsUsed}</dd></div>
          <div class="kv-item"><dt>Labs done in a real AWS account</dt><dd>{st.labTrackA}</dd></div>
        </dl>
        {tot.daysPassed > 0 && (
          <ShareCard
            character="cloudy"
            label="Share my progress"
            filename={`advent-of-cloud-progress-${tot.daysPassed}.png`}
            caption={progressCaption}
            spec={{
              kicker: "My Advent of Cloud so far",
              title: `${tot.daysPassed} of 12 rooms`,
              body: tot.daysPassed === 12 ? "Every room passed. Ready for the new year." : "Learning AWS one room a day with the AWS Student Builder Group.",
              figures: [[String(tot.totalPoints), "points"], [String(st.bestStreak), "best streak"], [String(earned.size), "badges"]],
              name,
            }}
          />
        )}
      </Card>

      <BackupCard code={backupCode(state)} />
      <SignOutCard />

      <h2>My rooms</h2>
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th scope="col">Day</th><th scope="col">Room</th><th scope="col">Status</th><th scope="col">Best score</th><th scope="col">Points</th><th scope="col">Hints</th></tr></thead>
          <tbody>
            {CONFIG.days.map((c) => {
              const d = state.days[c.day];
              return (
                <tr key={c.day}>
                  <td class="num">{c.day}</td>
                  <td><a href={`#/day/${c.day}/story`}>{c.title}</a></td>
                  <td>{roomStatus(statuses[c.day] ?? "locked-date", d, c.unlockAt)}</td>
                  <td class="num">{d && (d.pass || d.bestPercent) ? `${d.bestPercent}%` : "–"}</td>
                  <td class="num">{d?.pass ? pointsForDay(c.day, d) : "–"}</td>
                  <td class="num">{d?.hintsTotal ?? 0}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h2>My badges</h2>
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
    </div>
  );
}
