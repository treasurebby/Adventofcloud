import type { ComponentChildren } from "preact";

export function KeyValuePanel({ items }: { items: { label: string; value: ComponentChildren }[] }) {
  return (
    <dl class="kv">
      {items.map((it) => (
        <div class="kv-item" key={it.label}>
          <dt>{it.label}</dt>
          <dd>{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}
