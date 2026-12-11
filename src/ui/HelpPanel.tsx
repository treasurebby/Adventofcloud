import type { ComponentChildren } from "preact";
import { useEffect, useState } from "preact/hooks";

interface HelpContent { title: string; body: ComponentChildren }

let current: HelpContent | null = null;
const listeners = new Set<() => void>();

export function openHelp(content: HelpContent): void {
  current = content;
  listeners.forEach((l) => l());
}

export function closeHelp(): void {
  current = null;
  listeners.forEach((l) => l());
}

export function InfoLink({ title, body }: HelpContent) {
  return (
    <button type="button" class="info-link" onClick={() => openHelp({ title, body })}>
      Info
    </button>
  );
}

export function HelpPanel() {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    listeners.add(l);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && closeHelp();
    window.addEventListener("keydown", esc);
    return () => {
      listeners.delete(l);
      window.removeEventListener("keydown", esc);
    };
  }, []);
  if (!current) return null;
  return (
    <aside class="help-panel" aria-label="Help panel">
      <div class="help-head">
        <h2>{current.title}</h2>
        <button type="button" class="flash-close" aria-label="Close help" onClick={closeHelp}>×</button>
      </div>
      <div class="help-body">{current.body}</div>
    </aside>
  );
}
