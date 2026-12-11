// Shared body, face, arms and accessories for every character.
// A new character only supplies colour, glyph, accessory and personality.
// Style: sticker art, with a thick dark outline, sparkly eyes, cheeks and a soft ground shadow.
import type { ComponentChildren, JSX } from "preact";
import { useId } from "preact/hooks";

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
  /** Vertical shift for the Santa hat so it sits on the head. Default suits the square body. */
  hatOffset?: number;
}

const INK = "var(--char-ink)";
const WHITE = "var(--char-white)";
const LINE = 4;

function Mouth({ e }: { e: Expression }) {
  const s = { stroke: INK, "stroke-width": 3.5, fill: "none", "stroke-linecap": "round" as const };
  if (e === "happy") return <path d="M52 84 Q60 91 68 84" {...s} />;
  if (e === "sad") return <path d="M52 90 Q60 83 68 90" {...s} />;
  if (e === "thinking") return <path d="M54 87 Q60 85 66 88" {...s} />;
  return (
    <g>
      <path d="M49 82 Q60 100 71 82 Z" fill={INK} stroke={INK} stroke-width="2" stroke-linejoin="round" />
      <path d="M54 92 Q60 88 66 92 Q60 97 54 92 Z" fill="var(--char-cheek)" />
    </g>
  );
}

function Eyes({ e }: { e: Expression }) {
  const dx = e === "thinking" ? 2 : 0;
  const dy = e === "thinking" ? -2 : 0;
  if (e === "celebrating") {
    // Closed happy eyes: ^ ^
    return (
      <g stroke={INK} stroke-width="3.5" fill="none" stroke-linecap="round">
        <path d="M41 74 Q47 66 53 74" />
        <path d="M67 74 Q73 66 79 74" />
      </g>
    );
  }
  return (
    <g>
      <ellipse cx={47 + dx} cy={72 + dy} rx="5.5" ry="7" fill={INK} />
      <ellipse cx={73 + dx} cy={72 + dy} rx="5.5" ry="7" fill={INK} />
      <circle cx={49 + dx} cy={69 + dy} r="2.2" fill={WHITE} />
      <circle cx={75 + dx} cy={69 + dy} r="2.2" fill={WHITE} />
      {e === "sad" && <path d="M80 78 q3.5 6 0 9 q-3.5 -3 0 -9" fill="var(--pixel-cyan)" stroke={INK} stroke-width="1.5" />}
      {e === "sad" && <path d="M40 61 L52 64 M80 61 L68 64" stroke={INK} stroke-width="3" stroke-linecap="round" />}
    </g>
  );
}

function Cheeks() {
  return (
    <g fill="var(--char-cheek)" opacity="0.55">
      <ellipse cx="38" cy="83" rx="6" ry="3.5" />
      <ellipse cx="82" cy="83" rx="6" ry="3.5" />
    </g>
  );
}

/** A limb drawn twice: a wide dark stroke underneath, the colour on top. */
function Limb({ d, color }: { d: string; color: string }) {
  return (
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d={d} stroke={INK} stroke-width="10" />
      <path d={d} stroke={color} stroke-width="5" />
    </g>
  );
}

function Arms({ e, color }: { e: Expression; color: string }) {
  const up = e === "celebrating";
  const chin = e === "thinking";
  return (
    <g>
      <Limb d={up ? "M24 64 L10 42" : "M24 74 L12 88"} color={color} />
      <Limb d={up ? "M96 64 L110 42" : chin ? "M96 78 Q100 94 78 92" : "M96 74 L108 88"} color={color} />
    </g>
  );
}

function Legs({ color, skates }: { color: string; skates: boolean }) {
  return (
    <g>
      <Limb d="M46 100 L45 114" color={color} />
      <Limb d="M74 100 L75 114" color={color} />
      {skates ? (
        <g>
          <rect x="34" y="113" width="20" height="7" rx="3.5" fill={INK} />
          <rect x="66" y="113" width="20" height="7" rx="3.5" fill={INK} />
          <g fill="var(--pixel-orange)" stroke={INK} stroke-width="1.5">
            <circle cx="38" cy="124" r="3" /><circle cx="50" cy="124" r="3" />
            <circle cx="70" cy="124" r="3" /><circle cx="82" cy="124" r="3" />
          </g>
        </g>
      ) : (
        <g fill={INK}>
          <ellipse cx="42" cy="117" rx="9" ry="5" />
          <ellipse cx="78" cy="117" rx="9" ry="5" />
        </g>
      )}
    </g>
  );
}

function SantaHat({ offset }: { offset: number }) {
  return (
    <g transform={`translate(0 ${offset})`} stroke={INK} stroke-width="3" stroke-linejoin="round">
      {/* Floppy cone that droops to the right */}
      <path d="M36 32 Q44 10 70 10 Q92 12 100 30 L90 31 Q86 22 76 22 L84 32 Z" fill="var(--char-hat)" />
      <rect x="31" y="27" width="58" height="12" rx="6" fill={WHITE} />
      <circle cx="98" cy="31" r="7" fill={WHITE} />
    </g>
  );
}

function Scarf() {
  return (
    <g stroke={INK} stroke-width="2.5" stroke-linejoin="round">
      <rect x="22" y="92" width="76" height="11" rx="5" fill="var(--char-hat)" />
      <rect x="76" y="97" width="11" height="22" rx="4" fill="var(--char-hat)" />
      <path d="M34 93 v9 M46 93 v9 M58 93 v9 M70 93 v9" stroke={WHITE} stroke-width="2.5" />
    </g>
  );
}

function Extras({ list }: { list: Extra[] }) {
  return (
    <g>
      {list.includes("glasses") && (
        <g stroke={INK} stroke-width="3" fill="none">
          <circle cx="47" cy="72" r="10" /><circle cx="73" cy="72" r="10" />
          <path d="M57 72 h6" />
        </g>
      )}
      {list.includes("goggles") && (
        <g>
          <path d="M20 70 H100" stroke={INK} stroke-width="5" />
          <rect x="34" y="61" width="52" height="22" rx="11" fill="none" stroke={INK} stroke-width="4" />
        </g>
      )}
      {list.includes("crown") && <path d="M40 24 L46 6 L60 16 L74 6 L80 24 Z" fill="var(--pixel-orange)" stroke={INK} stroke-width="3" stroke-linejoin="round" />}
      {list.includes("backpack") && <rect x="98" y="46" width="13" height="36" rx="5" fill={INK} />}
    </g>
  );
}

export function Confetti() {
  return (
    <g stroke={INK} stroke-width="1.5">
      <rect x="6" y="10" width="7" height="7" fill="var(--pixel-orange)" transform="rotate(20 9 13)" />
      <rect x="106" y="8" width="7" height="7" fill="var(--pixel-cyan)" transform="rotate(-20 110 12)" />
      <rect x="14" y="30" width="6" height="6" fill="var(--pixel-green)" />
      <rect x="102" y="30" width="6" height="6" fill="var(--pixel-pink)" />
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
  const sticker = `sticker-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  return (
    <svg
      class={`character ${cls ?? ""}`}
      viewBox="0 0 120 130"
      width={size}
      height={(size * 130) / 120}
      role="img"
      aria-label={`${def.label} (${expression})`}
    >
      <defs>
        {/* White die-cut border, like the club stickers */}
        <filter id={sticker} x="-10%" y="-10%" width="120%" height="120%">
          <feMorphology in="SourceAlpha" operator="dilate" radius="2.5" result="grow" />
          <feFlood style={{ floodColor: "var(--char-white)" }} />
          <feComposite in2="grow" operator="in" result="border" />
          <feMerge><feMergeNode in="border" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <ellipse cx="60" cy="124" rx="36" ry="4" fill="var(--char-shadow)" />
      <g filter={`url(#${sticker})`}>
      {expression === "celebrating" && <Confetti />}
      <Arms e={expression} color={def.color} />
      <Legs color={def.color} skates={extras.includes("skates")} />
      {def.body ?? (
        <g>
          <rect x="20" y="20" width="80" height="82" rx="18" fill={def.color} stroke={INK} stroke-width={LINE} />
          <path d="M30 34 Q32 28 40 28" stroke={WHITE} stroke-width="4" fill="none" stroke-linecap="round" opacity="0.5" />
        </g>
      )}
      <g transform="translate(60 42)">{def.glyph}</g>
      <Cheeks />
      <Eyes e={expression} />
      <Mouth e={expression} />
      <Extras list={extras} />
      {def.accessory === "scarf" && <Scarf />}
      {def.accessory === "santa-hat" && !extras.includes("crown") && <SantaHat offset={def.hatOffset ?? -8} />}
      {expression === "thinking" && (
        <text x="100" y="22" font-size="18" font-weight="700" fill={WHITE} stroke={INK} stroke-width="1" font-family="var(--font-display)">?</text>
      )}
      </g>
    </svg>
  );
}
