// Shared body, face, arms and accessories for every character.
// A new character only supplies colour, glyph, accessory and personality.
import type { ComponentChildren, JSX } from "preact";

export type Expression = "happy" | "sad" | "thinking" | "celebrating";
export type Accessory = "santa-hat" | "scarf" | "none";
export type Extra = "glasses" | "skates" | "crown" | "goggles" | "backpack";

export interface CharacterDef {
  /** Accessible description, e.g. "S3, a cheerful green bucket". */
  label: string;
  /** CSS colour, normally a category token such as var(--cat-storage). */
  color: string;
  glyph: ComponentChildren;
  accessory: Accessory;
  extras?: Extra[];
  personality: string;
  /** Replace the rounded-square body (Cloudy uses this). */
  body?: ComponentChildren;
}

const INK = "var(--color-button-primary-text)";
const WHITE = "var(--color-text-on-dark)";

function Mouth({ e }: { e: Expression }) {
  if (e === "happy") return <path d="M50 84 Q60 93 70 84" stroke={INK} stroke-width="3" fill="none" stroke-linecap="round" />;
  if (e === "sad") return <path d="M50 90 Q60 82 70 90" stroke={INK} stroke-width="3" fill="none" stroke-linecap="round" />;
  if (e === "thinking") return <path d="M52 87 L66 85" stroke={INK} stroke-width="3" stroke-linecap="round" />;
  return <path d="M48 82 Q60 98 72 82 Z" fill={INK} />;
}

function Eyes({ e }: { e: Expression }) {
  const look = e === "thinking" ? -2 : 0;
  return (
    <g>
      <ellipse cx="48" cy="72" rx="7" ry="8" fill={WHITE} />
      <ellipse cx="72" cy="72" rx="7" ry="8" fill={WHITE} />
      <circle cx={48 + (e === "thinking" ? 2 : 0)} cy={73 + look} r="3.5" fill={INK} />
      <circle cx={72 + (e === "thinking" ? 2 : 0)} cy={73 + look} r="3.5" fill={INK} />
      {e === "sad" && <path d="M78 80 q3 6 0 8 q-3 -2 0 -8" fill="var(--color-info)" />}
      {e === "sad" && <path d="M40 62 L54 66 M80 62 L66 66" stroke={INK} stroke-width="2.5" stroke-linecap="round" />}
    </g>
  );
}

function Arms({ e, color }: { e: Expression; color: string }) {
  const up = e === "celebrating";
  const chin = e === "thinking";
  return (
    <g stroke={color} stroke-width="6" stroke-linecap="round" fill="none">
      <path d={up ? "M22 62 L8 40" : "M22 70 L10 84"} />
      <path d={up ? "M98 62 L112 40" : chin ? "M98 74 Q100 92 76 92" : "M98 70 L110 84"} />
    </g>
  );
}

function Legs({ color, skates }: { color: string; skates: boolean }) {
  return (
    <g>
      <path d="M46 100 L44 116 M74 100 L76 116" stroke={color} stroke-width="6" stroke-linecap="round" />
      {skates ? (
        <g>
          <rect x="34" y="114" width="18" height="6" rx="3" fill={INK} />
          <rect x="68" y="114" width="18" height="6" rx="3" fill={INK} />
          <circle cx="38" cy="124" r="3" fill="var(--color-warning)" /><circle cx="48" cy="124" r="3" fill="var(--color-warning)" />
          <circle cx="72" cy="124" r="3" fill="var(--color-warning)" /><circle cx="82" cy="124" r="3" fill="var(--color-warning)" />
        </g>
      ) : (
        <g fill={INK}>
          <ellipse cx="42" cy="118" rx="8" ry="4" />
          <ellipse cx="78" cy="118" rx="8" ry="4" />
        </g>
      )}
    </g>
  );
}

function SantaHat() {
  return (
    <g>
      <path d="M30 26 Q58 -6 92 18 L84 30 Z" fill="var(--color-error)" />
      <rect x="26" y="22" width="64" height="10" rx="5" fill={WHITE} transform="rotate(-6 58 27)" />
      <circle cx="94" cy="16" r="6" fill={WHITE} />
    </g>
  );
}

function Scarf() {
  return (
    <g>
      <rect x="24" y="92" width="72" height="9" rx="4" fill="var(--color-error)" />
      <rect x="76" y="96" width="9" height="20" rx="3" fill="var(--color-error)" />
      <path d="M30 92 v9 M42 92 v9 M54 92 v9 M66 92 v9" stroke={WHITE} stroke-width="2" />
    </g>
  );
}

function Extras({ list }: { list: Extra[] }) {
  return (
    <g>
      {list.includes("glasses") && (
        <g stroke={INK} stroke-width="2.5" fill="none">
          <rect x="38" y="64" width="20" height="16" rx="5" /><rect x="62" y="64" width="20" height="16" rx="5" />
          <path d="M58 71 h4" />
        </g>
      )}
      {list.includes("goggles") && <rect x="36" y="62" width="48" height="20" rx="10" fill="none" stroke={INK} stroke-width="3" />}
      {list.includes("crown") && <path d="M42 22 L48 8 L60 18 L72 8 L78 22 Z" fill="var(--color-warning)" stroke={INK} stroke-width="1.5" />}
      {list.includes("backpack") && <rect x="96" y="46" width="12" height="34" rx="4" fill={INK} />}
    </g>
  );
}

export function Confetti() {
  return (
    <g>
      <rect x="6" y="10" width="5" height="5" fill="var(--color-warning)" transform="rotate(20 8 12)" />
      <rect x="108" y="8" width="5" height="5" fill="var(--color-info)" transform="rotate(-20 110 10)" />
      <circle cx="18" cy="28" r="3" fill="var(--color-success)" />
      <circle cx="104" cy="30" r="3" fill="var(--color-error)" />
    </g>
  );
}

export interface CharacterProps {
  def: CharacterDef;
  expression?: Expression;
  size?: number;
  class?: string;
}

export function CharacterBase({ def, expression = "happy", size = 96, class: cls }: CharacterProps): JSX.Element {
  const extras = def.extras ?? [];
  return (
    <svg
      class={`character ${cls ?? ""}`}
      viewBox="0 0 120 130"
      width={size}
      height={(size * 130) / 120}
      role="img"
      aria-label={`${def.label} (${expression})`}
    >
      {expression === "celebrating" && <Confetti />}
      <Arms e={expression} color={def.color} />
      <Legs color={def.color} skates={extras.includes("skates")} />
      {def.body ?? <rect x="20" y="20" width="80" height="82" rx="16" fill={def.color} />}
      <g transform="translate(60 42)">{def.glyph}</g>
      <Eyes e={expression} />
      <Mouth e={expression} />
      <Extras list={extras} />
      {def.accessory === "scarf" && <Scarf />}
      {def.accessory === "santa-hat" && !extras.includes("crown") && <SantaHat />}
      {expression === "thinking" && <text x="96" y="20" font-size="16" fill={INK}>?</text>}
    </svg>
  );
}
