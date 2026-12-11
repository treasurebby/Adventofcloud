// HOW TO ADD A DAY
// 1. Copy this file to src/content/dayN.ts (N = the day number) and rename the export to dayN.
// 2. Fill in every field. Look at src/content/day1.ts and day2.ts for complete examples.
// 3. Add a character for every service: copy one entry in src/characters/day2.tsx into a new
//    src/characters/dayN.tsx and register it in src/characters/index.tsx.
// 4. Register the day in src/content/index.ts:  const CONTENT = { 1: day1, 2: day2, N: dayN };
// 5. Run: npm run validate   (fix anything it reports), then npm run check.
//
// Rules the validator enforces:
// - exactly 8 puzzles, at least one of each type, exactly one "boss" worth double points
// - every puzzle id unique across the whole app; no prompt starting with "What is"
// - every service has a character; showdown has one row per service
// - story is 3-5 sentences; each Cloudy bubble is at most 25 words
// - lab has 5-8 steps, a cleanup list, 3 verify items (their example must match their pattern),
//   and 3 Track B questions
// Never state AWS prices, free-tier limits or quotas as facts. Send learners to the official page.

import type { DayContent } from "../src/content/types";

export const dayN: DayContent = {
  day: 0, // <- the day number
  story: {
    title: "",
    paragraphs: [""],
    cloudy: ["", "", ""],
  },
  services: [
    {
      id: "",
      name: "",
      character: "", // key in src/characters
      job: "",
      useWhen: "",
      avoidWhen: "",
      example: "", // Nigerian context: fintech, flash sale, result portal, streaming...
      info: "", // shown in the help panel
    },
  ],
  showdown: {
    intro: "",
    factors: ["", "", ""],
    rows: [{ serviceId: "", values: ["", "", ""] }],
    scene: { title: "", setting: "", lines: [{ serviceId: "", text: "" }], verdict: "" },
  },
  puzzles: [
    // { id, type: "scenario", points: 10, prompt, options: [{id,text}], answerId, hint, explanation }
    // { id, type: "match", points: 12, prompt, pairs: [{id, service, scenario}], hint, explanation }
    // { id, type: "spot-mistake", points: 10, prompt, hotspots: [{id,label,x,y}], links: [[a,b]], wrongHotspotId, hint, explanation }
    //     diagram area is 480 x 260; boxes are 112 x 40 centred on x,y
    // { id, type: "order", points: 10, prompt, steps: [in correct order], hint, explanation }
    // { id, type: "snippet", points: 10, prompt, template: "aws s3 {{cmd}} ...", blanks: [{id:"cmd", accepted:["sync"]}], hint, explanation }
    // { id, type: "boss", points: 20, prompt, hint, explanation, parts: [two or more puzzles above, points: 0] }
  ],
  lab: {
    title: "",
    intro: "",
    safety: "Check the current AWS Free Tier page and the service's pricing page before you start.",
    steps: [{ text: "", expect: "" }],
    cleanup: [""],
    verify: [
      // Format checks only: answers are visible in the app's code.
      { id: "account", label: "Your AWS account ID", help: "12 digits.", pattern: "^\\d{12}$", example: "123456789012" },
    ],
    trackB: {
      intro: "",
      exhibitTitle: "",
      exhibit: "", // CLI output or console text
      questions: [{ id: "", prompt: "", options: [{ id: "a", text: "" }], answerId: "a", explanation: "" }],
    },
  },
  glossary: [{ term: "", text: "" }],
};
