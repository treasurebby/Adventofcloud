# Advent of Cloud 2026

A 12-day AWS learning challenge for the AWS Student Builder Group at Covenant University. One room unlocks each day from 14 December to Christmas Day, in the group's purple Builder style with a light Christmas layer.

It is a static site: no server and no database. Progress is saved in each learner's browser. Optionally, the app sends events to a Google Form so organisers can track everyone, and reads a published Google Sheet tab for the public leaderboard.

> Built by the AWS Student Builder Group, Covenant University. A student community project, not an official AWS training product.

## Status

| Day | State |
|---|---|
| 1 Cloud Foundations and Safety | Full room (story, family, showdown, 8 puzzles, lab, Track B) |
| 2 Storage Kingdom | Full room |
| 3 Compute Land | Full room |
| 4 Database Dimension | Full room |
| 5 Network North Pole | Full room |
| 6 Security Fortress | Full room |
| 7 Serverless and Messaging Workshop | Full room |
| 8 Watchtower | Full room |
| 9 Automation Elves | Full room |
| 10 Cost and Architecture | Full room |
| 11 Data and AI Sleigh | Full room |
| 12 BOSS LEVEL: Save Christmas | Full room (three-part final boss, account clean-up lab) |

**All 12 rooms are written.** Have someone who knows AWS proofread each room before it opens, especially the Track A lab steps, because the AWS console changes.

## Commands

You need Node.js 20 or newer.

```bash
npm install        # once
npm run dev        # local preview at the address it prints
npm run check      # typecheck + unit tests + content validation (run before every deploy)
npm run validate   # content validation only
npm run build      # makes the dist/ folder you deploy
```

---

## Organiser handover

Do these steps in order. Steps 1 to 4 take about 30 minutes. Until they are done the app still works, but learners see "Sync is not set up yet" and only their own stats on the leaderboard.

### 1. Create the Google Form

1. Go to forms.google.com and create a blank form called **Advent of Cloud events**.
2. In **Settings**, turn **off** "Collect email addresses", turn **off** "Limit to 1 response" and any "Restrict to users inâ€¦" option. Responses must be open to anyone with the link.
3. Add **16 Short answer questions**, **in exactly this order**, with exactly these titles. Make none of them required.

   | # | Question title | # | Question title |
   |---|---|---|---|
   | 1 | participantId | 9 | track |
   | 2 | name | 10 | onTime |
   | 3 | matric | 11 | totalPoints |
   | 4 | phone | 12 | streak |
   | 5 | event | 13 | daysPassed |
   | 6 | day | 14 | badgeCount |
   | 7 | dayScorePercent | 15 | progressCode |
   | 8 | hintsUsed | 16 | day12Submission |

4. **Get each `entry.NNN` id:** click the â‹® menu (top right), then **Get pre-filled link**. In each box type the question's own title (type `participantId` in the participantId box, `name` in the name box, and so on). Click **Get link**, then **Copy link**, and paste it somewhere you can read it. It looks like:
   `â€¦/viewform?usp=pp_url&entry.1234567890=participantId&entry.987654321=name&â€¦`
   Each `entry.NUMBER=title` pair tells you the id for that field.
5. **Get the submit URL:** copy the form's normal link (`https://docs.google.com/forms/d/e/LONG_ID/viewform`) and change the ending `viewform` to `formResponse`.

### 2. Link the Form to a Google Sheet

In the Form, open **Responses**, then **Link to Sheets**, then create a new spreadsheet. It gets a tab called **Form Responses 1** with these columns:

`A Timestamp Â· B participantId Â· C name Â· D matric Â· E phone Â· F event Â· G day Â· H dayScorePercent Â· I hintsUsed Â· J track Â· K onTime Â· L totalPoints Â· M streak Â· N daysPassed Â· O badgeCount Â· P progressCode Â· Q day12Submission`

âš ï¸ **This tab is private.** It holds names, matric numbers and phone numbers. Never publish it and never share the sheet publicly. Each row is one event (`register`, `pass`, `sync` or `day12_submit`), so it works as an activity log you can filter.

### 3. Add the Tracker and Leaderboard tabs

Add two tabs with the **+** at the bottom of the sheet. Paste each formula into the cell shown. If your sheet uses semicolons as separators (some locales do), replace `,` with `;`.

#### Tracker (private, organisers only)

- **A1** (one row per participant, using their latest event):
  ```
  =QUERY(SORTN(SORT('Form Responses 1'!A2:O,1,FALSE),9^9,2,2,TRUE),"select Col2, Col3, Col4, Col5, Col12, Col13, Col14, Col1 where Col2 is not null order by Col12 desc label Col2 'participantId', Col3 'name', Col4 'matric', Col5 'phone', Col12 'points', Col13 'streak', Col14 'daysPassed', Col1 'lastActivity'",0)
  ```
- **I1 to T1**: type the numbers `1` to `12` (one per cell). These are the day columns.
- **I2**, then drag it across to T2 and down as far as you need:
  ```
  =IF($A2="","",IF(COUNTIFS('Form Responses 1'!$B:$B,$A2,'Form Responses 1'!$F:$F,"pass",'Form Responses 1'!$G:$G,I$1)>0,"âœ“",""))
  ```
- **U1**: `No activity 2+ days`. **U2**, dragged down:
  ```
  =IF($A2="","",IF(NOW()-$H2>2,"YES",""))
  ```
- **Summary block.** Put the labels in W and the formulas in X:

  | Cell | Label (W) | Formula (X) |
  |---|---|---|
  | row 1 | Total registered | `=IFERROR(COUNTA(UNIQUE(FILTER('Form Responses 1'!B2:B,'Form Responses 1'!B2:B<>""))),0)` |
  | row 2 | Active in last 24h | `=IFERROR(COUNTA(UNIQUE(FILTER('Form Responses 1'!B2:B,'Form Responses 1'!A2:A>=NOW()-1))),0)` |
  | row 3 | Passed Day 1 | `=COUNTUNIQUEIFS('Form Responses 1'!B:B,'Form Responses 1'!F:F,"pass",'Form Responses 1'!G:G,1)` |
  | rows 4â€“14 | Passed Day 2 â€¦ Day 12 | Same formula as row 3, changing the last `1` to `2`, `3` â€¦ `12` |
  | row 15 | Finished Day 12 | `=COUNTUNIQUEIFS('Form Responses 1'!B:B,'Form Responses 1'!F:F,"pass",'Form Responses 1'!G:G,12)` |

#### Leaderboard (public, name and score only)

- **A1**:
  ```
  =QUERY(SORTN(SORT('Form Responses 1'!A2:O,1,FALSE),9^9,2,2,TRUE),"select Col2, Col3, Col12, Col13, Col14, Col15, Col1 where Col2 is not null order by Col12 desc, Col13 desc, Col1 asc label Col2 'participantId', Col3 'name', Col12 'points', Col13 'streak', Col14 'daysPassed', Col15 'badgeCount', Col1 'timestamp'",0)
  ```
  It contains no matric or phone columns. `participantId` is a random code the app uses to highlight "(you)". It is not personal data.
- **Publish only this tab:** File, then Share, then **Publish to web**. In the first dropdown choose **Leaderboard** (not "Entire document"). In the second choose **Comma-separated values (.csv)**. Click Publish and copy the URL.

### 4. Put the values in `src/config.ts`

Open `src/config.ts` and fill in:

```ts
googleForm: {
  formResponseUrl: "https://docs.google.com/forms/d/e/LONG_ID/formResponse",
  fields: {
    participantId: "entry.1234567890",   // from step 1.4
    name: "entry.â€¦",
    // â€¦all 16 fields
  },
},
leaderboardCsvUrl: "https://docs.google.com/spreadsheets/d/e/â€¦/pub?gid=â€¦&single=true&output=csv",
```

The app only sends a field if its entry id is filled in. Sync stays off until `formResponseUrl`, `participantId` and `event` are all set.

### 5. Change dates or the passcode

Also in `src/config.ts`:

- `days[].unlockAt`: ISO time with `+01:00` (Lagos). Keep one day per day.
- `days[11].closesAt`: when Day 12 becomes read-only.
- `adminPasscode`: **change it before launch.** Anyone who reads the site's code can find it, so it keeps casual visitors out but is not real security.
- `passMarkPercent`, `hashtag`, `shareInvite`.

### 6. Add or edit a day

1. Copy `docs/DAY_TEMPLATE.ts` to `src/content/day3.ts` (and so on) and follow the instructions at the top of that file. `day1.ts` and `day2.ts` are full examples.
2. Add a character per service in a new `src/characters/day3.tsx` (copy an entry from `day2.tsx`) and register it in `src/characters/index.tsx`.
3. Register the day in `src/content/index.ts`.
4. Run `npm run validate` and fix what it reports, then `npm run check`.

Never write AWS prices, free-tier limits or quotas as facts. Point learners to the official page.

### 7. Deploy

Run `npm run build`, then either:

- **Netlify:** go to app.netlify.com/drop and drag the `dist` folder onto the page; or
- **Vercel / Netlify with Git:** connect the repository, with build command `npm run build` and output folder `dist`.

Any static host works. The site only needs to answer requests with a normal `Date` header, which every common host does.

### 8. Test before launch

1. Open `#/cu-exec-desk` on the deployed site (for example `https://your-site.netlify.app/#/cu-exec-desk`) and enter the passcode. No link to this page appears anywhere in the app, so normal users never see the executive login. Change `adminPath` (and `adminPasscode`) in `src/config.ts` and share the new address only with executives. This opens the **executive dashboard**: launch checklist, schedule with preview links, how far learners got, who needs a nudge, top 10, and a progress-code checker. A purple **EXECUTIVE MODE** banner shows every room is open for preview; nothing scores or syncs, and preview progress resets when you reload. Set `organiserSheetUrl` in `src/config.ts` to add a button linking to your private sheet.
2. Play through Day 1 and Day 2, including both lab tracks. Sign out of the dashboard when done.
3. Then do **one real registration** and **one real Day 1 pass** (in a different browser, or after clearing site data). Within a minute, check that a `register` row and a `pass` row appear in **Form Responses 1** and that you appear in the **Tracker** and **Leaderboard** tabs.
4. Open `#/leaderboard` and confirm the shared table loads.

---

## How the rules work

- **Unlocks:** Day N opens at midnight Lagos time on its date, and only after Day Nâˆ’1 is passed. Finishing early never opens the next day early. Missed days stay open for catching up.
- **Pass:** at least 70% of the day's puzzle points correct on the first try within one attempt, plus 2 of 3 lab items (Track A or Track B, equal credit).
- **Points:** full points for a puzzle correct on the very first try. Half points (rounded down) for correct after a wrong answer or on any retake. âˆ’3 for a hint (never below 0). Only the best result per puzzle counts, so retakes cannot farm points. Lab: 10 per accepted item.
- **Time matters:**
  - Passing on the day's own Lagos date earns +25 and grows the streak.
  - Each streak day multiplies puzzle and lab points (Ã—1.1 for a streak of 2, up to Ã—1.5).
  - A late pass earns no bonus and breaks the streak. It starts again from 1 on the next on-time day.
  - Leaderboard ties go to whoever got there first.
- **Day 12** counts as on time until `closesAt`, adds +100 on pass, and becomes read-only after closing.
- **Badges:** Bucket Boss, Compute Captain, No-Hints Hero, Streak 7, Full 12/12 and Night Owl (`src/badges.ts`).

## Privacy

- Organisers see name, matric, phone and progress in the private responses tab.
- The public leaderboard shows only name, points, streak, days passed and badge count.
- The app never reads matric or phone from any source.

## Manual checklist before each release

- [ ] Works on a 360px-wide screen (Chrome DevTools device mode).
- [ ] A whole day can be played with the keyboard only (Tab, Enter, Space).
- [ ] Orange/dark colour pairs pass a contrast check (for example WebAIM Contrast Checker): primary button text `#0F1B2A` on `#EC7211`, `#FF9900` on `#232F3E`.
- [ ] After one visit, turning on airplane mode and reloading still shows the app.
- [ ] With "reduce motion" turned on in the device settings, the snow stops moving.
- [ ] `npm run check` passes and `npm run build` succeeds.

## Known limits and deferred scope

- **Answers live in the app's code.** A determined student can read them in the browser. Lab checks only test formats such as account IDs and ARNs. Secure server-side checking and anti-cheat are deferred.
- No real login or accounts. Progress lives in each browser, and clearing site data loses it, so learners can export a progress code from the leaderboard page.
- Google Form sync uses "no-cors", so the app cannot confirm delivery. It shows "Sync sent, not confirmed" and retries anything that failed to send.
- Day 12's build submission will be reviewed manually by organisers. There is no automatic grading.
- Content for Days 3 to 12 arrives in later batches using the day template.
