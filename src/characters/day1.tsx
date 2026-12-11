import type { CharacterDef } from "./CharacterBase";

const W = "var(--color-text-on-dark)";
const line = { stroke: W, "stroke-width": 3, fill: "none", "stroke-linecap": "round" as const };

export const day1Characters: Record<string, CharacterDef> = {
  region: {
    label: "Region, a purple globe who knows every road",
    color: "var(--cat-networking)",
    accessory: "scarf",
    personality: "Well travelled, always asks where your users live.",
    glyph: (
      <g {...line}>
        <circle r="13" />
        <ellipse rx="6" ry="13" />
        <path d="M-13 0 h26" />
      </g>
    ),
  },
  edge: {
    label: "Edge Location, a speedy purple courier",
    color: "var(--cat-networking)",
    accessory: "santa-hat",
    extras: ["backpack"],
    personality: "Impatient in a good way: hates making users wait.",
    glyph: (
      <g {...line}>
        <path d="M-12 -8 h16 M-14 0 h20 M-10 8 h14" />
        <path d="M8 -10 L16 0 L8 10" />
      </g>
    ),
  },
  shared: {
    label: "Shared Responsibility, a two-tone shield who splits the chores",
    color: "var(--cat-security)",
    accessory: "scarf",
    personality: "Fair-minded referee: you do your part, AWS does theirs.",
    glyph: (
      <g {...line}>
        <path d="M0 -14 L12 -9 V2 Q12 10 0 14 Q-12 10 -12 2 V-9 Z" />
        <path d="M0 -14 V14" />
      </g>
    ),
  },
  iam: {
    label: "IAM, a red gatekeeper with a key",
    color: "var(--cat-security)",
    accessory: "santa-hat",
    extras: ["glasses"],
    personality: "Polite but strict: no permission, no entry.",
    glyph: (
      <g {...line}>
        <circle cx="-6" r="6" />
        <path d="M0 0 h14 M10 0 v6 M14 0 v5" />
      </g>
    ),
  },
  mfa: {
    label: "Root and MFA, a red guard with a one-time code",
    color: "var(--cat-security)",
    accessory: "scarf",
    extras: ["crown"],
    personality: "The most powerful account, and nervous about it.",
    glyph: (
      <g {...line}>
        <rect x="-9" y="-13" width="18" height="26" rx="3" />
        <path d="M-4 -3 h8 M-4 3 h8" />
      </g>
    ),
  },
  budgets: {
    label: "Budgets, a pink piggy-bank planner",
    color: "var(--cat-management)",
    accessory: "santa-hat",
    personality: "Counts every kobo and shouts early, not late.",
    glyph: (
      <g {...line}>
        <ellipse rx="13" ry="9" />
        <path d="M-4 -9 h8 M-8 8 v5 M8 8 v5" />
      </g>
    ),
  },
  cloudwatch: {
    label: "CloudWatch Alarm, a pink lookout with a bell",
    color: "var(--cat-management)",
    accessory: "scarf",
    extras: ["goggles"],
    personality: "Never sleeps, rings the bell the moment a line is crossed.",
    glyph: (
      <g {...line}>
        <path d="M-10 6 Q-10 -12 0 -12 Q10 -12 10 6 Z" />
        <path d="M-13 6 h26 M-2 10 h4" />
      </g>
    ),
  },
};
