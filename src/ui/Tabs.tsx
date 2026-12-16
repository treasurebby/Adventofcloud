export interface TabDef { id: string; label: string; done?: boolean; disabled?: boolean }

export function Tabs({ tabs, active, hrefFor }: { tabs: TabDef[]; active: string; hrefFor: (id: string) => string }) {
  return (
    <nav class="tabs" aria-label="Lesson tasks">
      {tabs.map((t, i) => (
        <a
          key={t.id}
          href={t.disabled ? undefined : hrefFor(t.id)}
          class={`tab ${t.done ? "tab-done" : ""} ${t.id === active ? "tab-active" : ""} ${t.disabled ? "tab-disabled" : ""}`}
          aria-current={t.id === active ? "page" : undefined}
          aria-disabled={t.disabled ? "true" : undefined}
        >
          <span>{i + 1}</span>
          {t.label}{t.done && <span class="sr-only"> (completed)</span>}
        </a>
      ))}
    </nav>
  );
}
