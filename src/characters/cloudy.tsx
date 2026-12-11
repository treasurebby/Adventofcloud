import type { CharacterDef } from "./CharacterBase";

const PUFFS = (
  <>
    <circle cx="34" cy="76" r="22" />
    <circle cx="60" cy="50" r="28" />
    <circle cx="88" cy="70" r="22" />
    <rect x="12" y="70" width="98" height="34" rx="17" />
  </>
);

/** Cloudy, the guide: a fluffy purple cloud in a Santa hat, drawn like a sticker. */
export const cloudy: CharacterDef = {
  label: "Cloudy, a fluffy purple cloud guide in a Santa hat",
  color: "var(--char-cloudy)",
  accessory: "santa-hat",
  hatOffset: 0,
  personality: "Warm, encouraging, loves a good pun.",
  body: (
    <g>
      {/* Outline first, then the fill on top, so the puffs merge into one shape. */}
      <g fill="var(--char-ink)" stroke="var(--char-ink)" stroke-width="8">{PUFFS}</g>
      <g fill="var(--char-cloudy)">{PUFFS}</g>
      {/* Soft highlights on the top puffs */}
      <path d="M42 40 Q52 28 66 28" stroke="var(--char-cloudy-light)" stroke-width="5" fill="none" stroke-linecap="round" />
      <path d="M20 70 Q24 62 32 60" stroke="var(--char-cloudy-light)" stroke-width="4" fill="none" stroke-linecap="round" />
    </g>
  ),
  glyph: null,
};
