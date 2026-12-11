import type { SnippetPuzzle } from "../content/types";
import type { SnippetValue } from "./grading";

export function Snippet({ p, value, onChange, locked }: { p: SnippetPuzzle; value: unknown; onChange: (v: SnippetValue) => void; locked: boolean }) {
  const v = (value ?? {}) as SnippetValue;
  const parts = p.template.split(/\{\{(\w+)\}\}/);
  return (
    <pre class="snippet">
      {parts.map((part, i) =>
        i % 2 === 0 ? (
          <span key={i}>{part}</span>
        ) : (
          <input
            key={i}
            class="snippet-blank"
            aria-label={`Blank ${part}`}
            disabled={locked}
            value={v[part] ?? ""}
            size={Math.max(6, (v[part] ?? "").length + 1)}
            autocapitalize="off"
            autocomplete="off"
            spellcheck={false}
            onInput={(e) => onChange({ ...v, [part]: (e.target as HTMLInputElement).value })}
          />
        ),
      )}
    </pre>
  );
}
