import type { SpotMistakePuzzle } from "../content/types";

const BW = 112;
const BH = 40;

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
              <rect x={h.x - BW / 2} y={h.y - BH / 2} width={BW} height={BH} rx="6" />
              <text x={h.x} y={h.y + 4} text-anchor="middle">{h.label}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
