import type { CharacterDef } from "./CharacterBase";

/** Cloudy, the guide: an orange cloud with navy trim and a Santa hat. */
export const cloudy: CharacterDef = {
  label: "Cloudy, an orange cloud guide in a Santa hat",
  color: "var(--color-accent)",
  accessory: "santa-hat",
  personality: "Warm, encouraging, loves a good pun.",
  body: (
    <path
      d="M24 102 Q6 102 8 82 Q8 64 26 62 Q24 36 50 34 Q66 20 84 36 Q108 36 108 62 Q118 70 112 88 Q108 102 92 102 Z"
      fill="var(--color-accent)"
      stroke="var(--color-nav-bg)"
      stroke-width="4"
    />
  ),
  glyph: null,
};
