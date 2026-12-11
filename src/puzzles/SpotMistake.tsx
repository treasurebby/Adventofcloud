import type { SpotMistakePuzzle } from "../content/types";

const BW = 136;
const BH = 44;
const LINE_CHARS = 19;

/** Split a label into at most two lines so it fits inside its box. */
export function wrapLabel(label: string): string[] {
  if (label.length <= LINE_CHARS) return [label];
  const words = label.split(" ");
  let first = "";
  while (words.length && (first + " " + words[0]).trim().length <= LINE_CHARS) first = (first + " " + words.shift()).trim();
  if (!first) first = words.shift() ?? "";
  return [first, words.join(" ")].filter(Boolean);
}

export function SpotMistake({ p, value, onChange, locked }: { p: SpotMistakePuzzle; value: unknown; onChange: (v: string) => void; locked: boolean }) {
  const pos = (id: string) => p.hotspots.find((h) => h.id === id);
  return (
    <div class="diagram">
      <p class="muted">Tap the one component that is wrong.</p>
      <svg viewBox="0 0 480 260" role="group" aria-label="Architecture diagram">
        {p.links.map(([a, b], i) => {
          const A = pos(a);
          const B = pos(b);
          return A && B ? <line key={i} x1={A.x} y1={A.y} x2={B.x} y2={B.y} class="diagram-link" /> : null;
        })}
        {p.hotspots.map((h) => {
          const selected = value === h.id;
          const pick = () => !locked && onChange(h.id);
          return (
            <g
              key={h.id}
              role="button"
              tabIndex={locked ? -1 : 0}
              aria-pressed={selected}
              aria-label={h.label}
              class={`diagram-node ${selected ? "diagram-selected" : ""}`}
              onClick={pick}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), pick())}
            >
              <rect x={h.x - BW / 2} y={h.y - BH / 2} width={BW} height={BH} rx="2" />
              <text x={h.x} y={h.y} text-anchor="middle">
                {wrapLabel(h.label).map((line, i, all) => (
                  <tspan key={i} x={h.x} dy={i === 0 ? (all.length === 1 ? 4 : -3) : 14}>{line}</tspan>
                ))}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
