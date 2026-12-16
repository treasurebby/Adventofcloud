// Room engine: tabs, per-step progress, and each tab's view.
import { useEffect, useState } from "preact/hooks";
import { CONFIG, dayConfig } from "../config";
import type { DayContent } from "../content/types";
import { getContent } from "../content";
import { Character } from "../characters";
import { computeBadges } from "../badges";
import { markVisited, maxPoints, pointsForDay, totals } from "../game";
import { useNow } from "../hooks";
import { PuzzleRunner } from "../puzzles/PuzzleRunner";
import { navigate } from "../router";
import { streakMultiplier } from "../scoring";
import { backupCode, getDay, setState, type AppState } from "../store";
import { BackupCard } from "../ui/BackupCard";
import { availability } from "../unlock";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card, Cards } from "../ui/Cards";
import { ShareCard } from "../ui/ShareCard";
import { Countdown } from "../ui/Countdown";
import { Flashbar } from "../ui/Flashbar";
import { InfoLink, openHelp } from "../ui/HelpPanel";
import { KeyValuePanel } from "../ui/KeyValuePanel";
import { Table } from "../ui/Table";
import { Tabs, type TabDef } from "../ui/Tabs";
import { LabView } from "./LabView";

const TABS = [
  { id: "story", label: "Story" },
  { id: "family", label: "Learn" },
  { id: "showdown", label: "Compare" },
  { id: "puzzles", label: "Practise" },
  { id: "lab", label: "Lab" },
  { id: "complete", label: "Done" },
];

export function Bubble({ text, who = "cloudy" }: { text: string; who?: string }) {
  return (
    <div class="bubble-row">
      <Character id={who} expression="happy" size={64} />
      <p class="bubble">{text}</p>
    </div>
  );
}

export function RoomPage({ state, day, tab }: { state: AppState; day: number; tab: string }) {
  const t = useNow(1000);
  const cfg = dayConfig(day);
  const content = getContent(day);
  const progress = getDay(day);
  const avail = availability(day, state.admin ? { ...state.days, ...Object.fromEntries(CONFIG.days.map((d) => [d.day, getDay(d.day)])) } : state.days, t, state.admin);
  const locked = avail.status === "locked-date" || avail.status === "locked-prev";
  const activeTab = TABS.some((x) => x.id === tab) ? tab : "story";

  useEffect(() => {
    if (!locked && content) markVisited(day, activeTab);
  }, [day, activeTab, locked, !!content]);

  if (!cfg) return null;
  const accent = `var(--cat-${cfg.themeCategory})`;
  const header = <h1 class="lesson-title">{cfg.title}</h1>;

  if (locked) {
    const prev = dayConfig(day - 1);
    return (
      <div>
        {header}
        <Card class="center">
          <Character id="cloudy" expression="thinking" size={110} />
          {avail.status === "locked-prev" && prev && (
            <>
              <h2>Pass Day {prev.day} first</h2>
              <p>Lessons open in order. Finish Day {prev.day}: {prev.title} to open this one.</p>
              <Button variant="primary" onClick={() => navigate({ name: "day", day: prev.day, tab: "story" })}>Go to Day {prev.day}</Button>
            </>
          )}
          {avail.unlocksAt !== undefined && avail.unlocksAt > t && <Countdown to={avail.unlocksAt} prefix={`Day ${day} unlocks in`} />}
        </Card>
      </div>
    );
  }

  if (!content) {
    return (
      <div>
        {header}
        <Card class="center">
          <Character id="cloudy" expression="thinking" size={110} />
          <h2>Lesson being prepared</h2>
          <p>The elves are preparing this lesson. Check back soon.</p>
        </Card>
      </div>
    );
  }

  const done = new Set(progress.visited);
  const tabs: TabDef[] = TABS.map((x) => ({
    ...x,
    done: x.id === "puzzles" ? progress.bestPercent >= CONFIG.passMarkPercent : x.id === "lab" ? !!progress.pass : x.id === "complete" ? !!progress.pass : done.has(x.id),
  }));
  const go = (id: string) => navigate({ name: "day", day, tab: id });
  const nextTab = (id: string) => (
    <div class="lesson-actions">
      <Glossary c={content} />
      <Button variant="primary" onClick={() => go(id)}>Continue to {TABS.find((step) => step.id === id)?.label} →</Button>
    </div>
  );

  return (
    <div>
      {header}
      {avail.readOnly && <Flashbar type="info">This lesson has closed. You can still review it, but you can’t earn more points.</Flashbar>}
      <Tabs tabs={tabs} active={activeTab} hrefFor={(id) => `#/day/${day}/${id}`} />
      <div class="room-body">
        {activeTab === "story" && <StoryTab c={content} next={nextTab("family")} />}
        {activeTab === "family" && <FamilyTab c={content} accent={accent} next={nextTab("showdown")} />}
        {activeTab === "showdown" && <ShowdownTab c={content} next={nextTab("puzzles")} />}
        {activeTab === "puzzles" && (
          <PuzzleRunner content={content} progress={progress} participantId={state.participantId} readOnly={avail.readOnly} onFinish={() => go("lab")} />
        )}
        {activeTab === "lab" && <LabView day={day} lab={content.lab} state={progress.lab} readOnly={avail.readOnly} onDone={() => go("complete")} />}
        {activeTab === "complete" && <CompleteTab state={state} c={content} />}
      </div>
    </div>
  );
}

function Glossary({ c }: { c: DayContent }) {
  return (
    <Button onClick={() => openHelp({ title: "Today's glossary", body: <dl class="glossary">{c.glossary.map((g) => <div key={g.term}><dt>{g.term}</dt><dd>{g.text}</dd></div>)}</dl> })}>
      Today’s glossary
    </Button>
  );
}

function StoryTab({ c, next }: { c: DayContent; next: preact.ComponentChildren }) {
  return (
    <div>
      <dl class="lesson-summary">
        <div><dt>You will build</dt><dd>{c.lab.outcome}</dd></div>
        <div><dt>Time</dt><dd>Self-paced</dd></div>
        <div><dt>You need</dt><dd>An AWS account for Track A only</dd></div>
      </dl>
      <Card class="story">
        <h2>{c.story.title}</h2>
        {c.story.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      </Card>
      {next}
    </div>
  );
}

function FamilyTab({ c, accent, next }: { c: DayContent; accent: string; next: preact.ComponentChildren }) {
  return (
    <div>
      <details>
        <summary>Cloudy’s introduction</summary>
        {c.story.cloudy.map((b, i) => <Bubble key={i} text={b} />)}
      </details>
      <p class="lead">Meet the whole family. Each one has a job it is great at, and jobs it should never take.</p>
      <Cards min={280}>
        {c.services.map((s) => (
          <Card key={s.id} accent={accent} class="service-card">
            <div class="service-head">
              <Character id={s.character} size={80} />
              <div>
                <h3>{s.name}</h3>
                <p class="service-job">{s.job}</p>
              </div>
            </div>
            <KeyValuePanel items={[
              { label: "Use it when", value: s.useWhen },
              { label: "Don't use it when", value: s.avoidWhen },
              { label: "Naija example", value: s.example },
            ]} />
            <InfoLink title={s.name} body={<p>{s.info}</p>} />
          </Card>
        ))}
      </Cards>
      {next}
    </div>
  );
}

function ShowdownTab({ c, next }: { c: DayContent; next: preact.ComponentChildren }) {
  const sd = c.showdown;
  const name = (id: string) => c.services.find((s) => s.id === id);
  return (
    <div>
      <p class="lead">{sd.intro}</p>
      <Table
        caption="Service comparison"
        headers={["Service", ...sd.factors]}
        rows={sd.rows.map((r) => [name(r.serviceId)?.name ?? r.serviceId, ...r.values])}
      />
      <Card class="scene">
        <h3>{sd.scene.title}</h3>
        <p class="muted">{sd.scene.setting}</p>
        {sd.scene.lines.map((l, i) => {
          const s = name(l.serviceId);
          return (
            <div class={`bubble-row ${i % 2 ? "bubble-right" : ""}`} key={i}>
              <Character id={s?.character ?? l.serviceId} expression={i === sd.scene.lines.length - 1 ? "celebrating" : "thinking"} size={64} />
              <p class="bubble"><strong>{s?.name ?? "Cloudy"}:</strong> {l.text}</p>
            </div>
          );
        })}
        <Bubble text={sd.scene.verdict} />
      </Card>
      {next}
    </div>
  );
}

function CompleteTab({ state, c }: { state: AppState; c: DayContent }) {
  const d = getDay(c.day);
  const badges = computeBadges(state.admin ? {} : state.days);
  const fresh = badges.filter((b) => !state.badgesSeen.includes(b.id));
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (fresh.length && !state.admin) setState((s) => ({ ...s, badgesSeen: [...s.badgesSeen, ...fresh.map((b) => b.id)] }));
  }, [fresh.length]);

  if (!d.pass) {
    return (
      <Card class="center">
        <Character id="cloudy" expression="thinking" size={110} />
        <h2>Not passed yet</h2>
        <p>You need at least {CONFIG.passMarkPercent}% on the puzzles (now {d.bestPercent}%) and 2 of 3 lab items.</p>
      </Card>
    );
  }
  const url = location.href.split("#")[0] ?? "";
  const msg = `I just finished Day ${c.day} of Advent of Cloud! ${CONFIG.hashtag} Join me: ${url}`;
  const pts = state.admin ? 0 : pointsForDay(c.day, d);
  const tot = totals();
  return (
    <div>
      <Card class="center celebrate">
        <Character id="cloudy" expression="celebrating" size={130} />
        <h2>Day {c.day} complete!</h2>
        {state.admin && <Flashbar type="info">Admin preview: no points are recorded.</Flashbar>}
        <KeyValuePanel items={[
          { label: "Puzzle score", value: `${d.pass.percent}% (best ${d.bestPercent}%)` },
          { label: "Points for this day", value: `${pts}` },
          { label: "On time", value: d.pass.onTime ? "Yes, +25 bonus" : "No, finished after the day ended" },
          { label: "Streak", value: `${d.pass.streak} (×${streakMultiplier(d.pass.streak).toFixed(1)})` },
          { label: "Total points", value: `${tot.totalPoints}` },
          { label: "Puzzle max today", value: `${maxPoints(c)}` },
        ]} />
      </Card>
      {fresh.length > 0 && (
        <Card>
          <h3>New badge{fresh.length > 1 ? "s" : ""}!</h3>
          <div class="badge-grid">
            {fresh.map((b) => (
              <div class="badge-tile" key={b.id}>
                <Character id={b.character} expression="celebrating" size={72} /><strong>{b.name}</strong><span class="muted small">{b.description}</span>
                {!state.admin && <ShareCard character={b.character} label="Share badge" filename={`advent-of-cloud-${b.id}.png`} caption={`I earned the ${b.name} badge in Advent of Cloud 2026, a 12-day AWS challenge by the AWS Student Builder Group, Covenant University. ${CONFIG.hashtag} ${url}`} spec={{ kicker: "Badge earned", title: b.name, body: b.description, name: state.profile?.name ?? "Builder" }} />}
              </div>
            ))}
          </div>
        </Card>
      )}
      <Card>
        <h3>Share it</h3>
        <p class="share-msg">{msg}</p>
        {!state.admin && (
          <ShareCard
            character={c.services[0]?.character ?? "cloudy"}
            filename={`advent-of-cloud-day-${c.day}.png`}
            caption={msg}
            spec={{ kicker: `Day ${c.day} of 12 complete`, title: dayConfig(c.day)?.title ?? `Day ${c.day}`, body: `${d.pass.percent}% on the puzzles${d.pass.onTime ? ", finished on time" : ""}.`, figures: [[String(pts), "points"], [String(d.pass.streak), "day streak"]], name: state.profile?.name ?? "Builder" }}
          />
        )}
        <div class="row">
          <a class="btn" href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>
          <Button onClick={() => navigator.clipboard?.writeText(msg).then(() => setCopied(true), () => setCopied(false))}>
            {copied ? "Copied" : "Copy message"}
          </Button>
        </div>
        <p><Badge color="blue">Next</Badge> <a href="#/">Back to the workshop</a></p>
      </Card>
      {!state.admin && state.profile && <BackupCard code={backupCode(state)} />}
    </div>
  );
}
