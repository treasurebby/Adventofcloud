import type { ComponentChildren } from "preact";

export type BadgeColor = "grey" | "green" | "red" | "blue" | "orange";

export function Badge({ color = "grey", children }: { color?: BadgeColor; children: ComponentChildren }) {
  return <span class={`badge badge-${color}`}>{children}</span>;
}
