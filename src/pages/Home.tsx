import { CONFIG } from "../config";
import { BADGES } from "../badges";
import { Character } from "../characters";
import { totals } from "../game";
import { useNow } from "../hooks";
import type { AppState } from "../store";
import { nextUnlock, type DayStatus } from "../unlock";
import { useRef } from "preact/hooks";

const STATUS: Record<DayStatus, string> = {
  "locked-date": "Locked",
  "locked-prev": "Locked",
  available: "Available",
  "in-progress": "In progress",
  passed: "Passed",
};

export function HomePage({ state, statuses }: { state: AppState; statuses: Record<number, DayStatus> }) {
  const guide = useRef<HTMLDialogElement>(null);
  const t = useNow(1000);
  const tot = totals(t);
  const upcoming = nextUnlock(t);
  const current = CONFIG.days.find(d => statuses[d.day] === "in-progress" || statuses[d.day] === "available");
  const progress = current && state.days[current.day];
  const step = progress && progress.bestPercent >= CONFIG.passMarkPercent ? "lab"
    : progress?.visited.filter(id => id !== "complete").pop() ?? "story";
  const earned = new Set(tot.badges.map(b => b.id));
  return (
    <div class="workshop">
      <section class="hero">
        <div class="hero-text">
          <p class="hero-welcome">Welcome{state.profile && `, ${state.profile.name}`}!</p>
          <h1>Santa’s Cloud<br />Workshop<span class="room-art" data-room="11" aria-hidden="true" /></h1>
          <p class="hero-lead">The North Pole is moving to the cloud. Help Santa store letters, track gifts and get ready for midnight in 12 daily AWS lessons.</p>
          <div class="hero-actions">
            {current ? (
              <a class="workshop-action" href={`#/day/${current.day}/${step}`}>
                {statuses[current.day] === "in-progress" ? "Continue" : "Start"} Day {current.day} →
              </a>
            ) : tot.daysPassed === CONFIG.days.length ? (
              <a class="workshop-action" href="#/profile">View my results →</a>
            ) : (
              <button type="button" class="workshop-action" onClick={() => {
                const lessons = document.getElementById("lessons");
                lessons?.focus({ preventScroll: true });
                lessons?.scrollIntoView();
              }}>Explore lessons ↓</button>
            )}
            <button class="btn-link" type="button" aria-haspopup="dialog" onClick={() => guide.current?.showModal()}>How it works</button>
            <dialog ref={guide} class="workshop-modal" aria-labelledby="guide-title" onClick={e => {
              if (e.target === e.currentTarget) e.currentTarget.close();
            }}>
              <div>
                <header class="help-head">
                  <h2 id="guide-title">How the workshop works</h2>
                  <button class="flash-close" type="button" aria-label="Close" onClick={() => guide.current?.close()}>×</button>
                </header>
                <h3>One lesson a day</h3>
                <p>Lessons open at midnight in Lagos from 20 to 31 December. Finish each lesson to unlock the next one.</p>
                <h3>Practise, then build</h3>
                <p>Read the story, compare AWS services and score at least {CONFIG.passMarkPercent}% on the puzzles. Finish the lab in your own AWS account or take the no-account track for the same credit.</p>
                <h3>Keep your streak</h3>
                <p>Finish each lesson on the day it opens to grow your streak and multiply your points.</p>
              </div>
            </dialog>
          </div>
        </div>
        <div class="workshop-guide">
          <Character id="cloudy" expression={tot.daysPassed === CONFIG.days.length ? "celebrating" : "happy"} size={240} />
          <div class="guide-sign">
            {upcoming ? (
              <HeroCountdown day={upcoming.day} left={upcoming.at - t} />
            ) : current ? (
              <><span>Up next</span><strong>{current.title}</strong></>
            ) : (
              <><span>Workshop complete</span><strong>{tot.totalPoints} points</strong></>
            )}
          </div>
        </div>
      </section>
      <div class="calendar-heading" id="lessons" tabIndex={-1}>
        <h2>Lessons</h2>
        <span>{tot.daysPassed} of {CONFIG.days.length} passed</span>
        <div class="lesson-meter" aria-hidden="true">
          {CONFIG.days.map(d => <i key={d.day} class={statuses[d.day] === "passed" ? "passed" : ""} />)}
        </div>
      </div>
      <div class="lesson-calendar">
        {CONFIG.days.map(d => {
          const st = statuses[d.day] ?? "locked-date";
          return (
            <a href={`#/day/${d.day}/story`} class={`day-card status-${st}`} key={d.day}>
              <span class="room-art" data-room={d.day} aria-hidden="true" />
              <span class="day-date">Day {String(d.day).padStart(2, "0")} <span>/</span> {new Date(d.unlockAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: CONFIG.timezone })}</span>
              <strong>{d.title}</strong>
              <span class="day-status">{STATUS[st]}</span>
            </a>
          );
        })}
      </div>
      <div class="calendar-heading">
        <h2>Badges</h2>
        <span>{earned.size} of {BADGES.length} earned</span>
        <a class="small" href="#/profile">My progress →</a>
      </div>
      <div class="workshop-badges">
        {BADGES.map(b => (
          <div class={earned.has(b.id) ? "" : "badge-locked"} key={b.id}>
            <Character id={b.character} expression={earned.has(b.id) ? "celebrating" : "thinking"} size={60} />
            <div><strong>{b.name}</strong><p>{b.description}</p></div>
          </div>
        ))}
      </div>
    </div>
  );
}

function HeroCountdown({ day, left }: { day: number; left: number }) {
  const s = Math.ceil(left / 1000);
  const parts: [number, string][] = [[Math.floor(s / 86400), "days"], [Math.floor(s / 3600) % 24, "hrs"], [Math.floor(s / 60) % 60, "min"], [s % 60, "sec"]];
  return (
    <>
      <span>Day {day} opens in</span>
      <div class="count-tiles" role="timer">
        {parts.map(([n, unit]) => (
          <span key={unit}><b>{String(n).padStart(2, "0")}</b><small>{unit}</small></span>
        ))}
      </div>
    </>
  );
}
