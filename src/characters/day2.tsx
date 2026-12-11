import type { CharacterDef } from "./CharacterBase";

const W = "var(--color-text-on-dark)";
const line = { stroke: W, "stroke-width": 3, fill: "none", "stroke-linecap": "round" as const };
const GREEN = "var(--cat-storage)";

export const day2Characters: Record<string, CharacterDef> = {
  s3: {
    label: "S3, a cheerful green bucket",
    color: GREEN,
    accessory: "santa-hat",
    personality: "Stores anything, forgets nothing, very chatty about it.",
    glyph: (
      <g {...line}>
        <ellipse cy="-9" rx="13" ry="4" />
        <path d="M-13 -9 L-9 12 Q0 15 9 12 L13 -9" />
      </g>
    ),
  },
  glacier: {
    label: "S3 Glacier, a sleepy ice-block archivist",
    color: GREEN,
    accessory: "scarf",
    extras: ["glasses"],
    personality: "Slow to wake but never loses an old file.",
    glyph: (
      <g {...line}>
        <path d="M-13 10 L-6 -10 L0 0 L6 -12 L13 10 Z" />
      </g>
    ),
  },
  ebs: {
    label: "EBS, a sturdy green hard drive who sticks to one server",
    color: GREEN,
    accessory: "santa-hat",
    personality: "Loyal: attaches to one machine and serves it fast.",
    glyph: (
      <g {...line}>
        <rect x="-13" y="-10" width="26" height="20" rx="3" />
        <circle cx="6" cy="0" r="3" />
        <path d="M-8 -4 h6 M-8 4 h6" />
      </g>
    ),
  },
  efs: {
    label: "EFS, a friendly shared folder with many hands",
    color: GREEN,
    accessory: "scarf",
    personality: "Loves company: many servers can use it at once.",
    glyph: (
      <g {...line}>
        <path d="M-13 -8 h9 l3 3 h14 v15 h-26 Z" />
        <path d="M-6 3 h12" />
      </g>
    ),
  },
  fsx: {
    label: "FSx, a green specialist in a lab coat",
    color: GREEN,
    accessory: "santa-hat",
    extras: ["goggles"],
    personality: "Speaks Windows file shares and high-performance computing fluently.",
    glyph: (
      <g {...line}>
        <path d="M-12 -11 h18 M-12 -11 v22 M-12 0 h12" />
        <path d="M4 2 l9 9 M13 2 l-9 9" />
      </g>
    ),
  },
  storagegateway: {
    label: "Storage Gateway, a green bridge-keeper",
    color: GREEN,
    accessory: "scarf",
    personality: "Connects the office server room to the cloud without drama.",
    glyph: (
      <g {...line}>
        <path d="M-14 8 Q0 -14 14 8" />
        <path d="M-14 8 h28 M-7 8 v-6 M7 8 v-6" />
      </g>
    ),
  },
  snow: {
    label: "Snow Family, a rugged green suitcase with handles",
    color: GREEN,
    accessory: "santa-hat",
    extras: ["skates"],
    personality: "Travels by truck when the internet is too slow.",
    glyph: (
      <g {...line}>
        <rect x="-12" y="-7" width="24" height="18" rx="3" />
        <path d="M-5 -7 v-5 h10 v5" />
        <path d="M-6 2 l3 -3 l3 3 l3 -3 l3 3" />
      </g>
    ),
  },
};
