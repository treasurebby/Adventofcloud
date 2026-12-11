import type { OrderPuzzle } from "../content/types";
import type { OrderValue } from "./grading";

export function Order({ p, value, onChange, locked }: { p: OrderPuzzle; value: unknown; onChange: (v: OrderValue) => void; locked: boolean }) {
  const order = (value ?? []) as OrderValue;
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= order.length) return;
    const next = order.slice();
    [next[i], next[j]] = [next[j] as number, next[i] as number];
    onChange(next);
  };
  return (
    <ol class="order">
      {order.map((stepIdx, i) => (
        <li key={stepIdx} class="order-item">
          <span class="order-text">{p.steps[stepIdx]}</span>
          <span class="order-btns">
            <button type="button" disabled={locked || i === 0} onClick={() => move(i, -1)} aria-label={`Move up: ${p.steps[stepIdx]}`}>▲</button>
            <button type="button" disabled={locked || i === order.length - 1} onClick={() => move(i, 1)} aria-label={`Move down: ${p.steps[stepIdx]}`}>▼</button>
          </span>
        </li>
      ))}
    </ol>
  );
}
