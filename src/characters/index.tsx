import { CharacterBase, type CharacterDef, type Expression } from "./CharacterBase";
import { cloudy } from "./cloudy";
import { day1Characters } from "./day1";
import { day2Characters } from "./day2";
import { laterCharacters } from "./later";

const W = "var(--color-text-on-dark)";

/** EC2 is used by the Compute Captain badge ahead of Day 3. */
const ec2: CharacterDef = {
  label: "EC2, an orange server-robot",
  color: "var(--cat-compute)",
  accessory: "santa-hat",
  extras: ["goggles"],
  personality: "Hard-working, comes in every size you can think of.",
  glyph: (
    <g stroke={W} stroke-width="3" fill="none">
      <rect x="-10" y="-10" width="20" height="20" rx="2" />
      <path d="M-5 -14 v4 M5 -14 v4 M-5 10 v4 M5 10 v4 M-14 -5 h4 M-14 5 h4 M10 -5 h4 M10 5 h4" />
    </g>
  ),
};

export const CHARACTERS: Record<string, CharacterDef> = { cloudy, ec2, ...day1Characters, ...day2Characters, ...laterCharacters };

export function Character({ id, expression, size }: { id: string; expression?: Expression; size?: number }) {
  const def = CHARACTERS[id] ?? cloudy;
  return <CharacterBase def={def} expression={expression} size={size} />;
}

export type { Expression };
