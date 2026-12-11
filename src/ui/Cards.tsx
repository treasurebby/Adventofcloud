import type { ComponentChildren } from "preact";

export function Cards({ children, min = 260 }: { children: ComponentChildren; min?: number }) {
  return <div class="cards" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${min}px), 1fr))` }}>{children}</div>;
}

export function Card({ children, accent, class: cls }: { children: ComponentChildren; accent?: string; class?: string }) {
  return (
    <section class={`card ${cls ?? ""}`} style={accent ? { "--card-accent": accent } : undefined}>
      {children}
    </section>
  );
}
