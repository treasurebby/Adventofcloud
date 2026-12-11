import type { ComponentChildren } from "preact";

export type FlashType = "success" | "error" | "warning" | "info";

export function Flashbar({ type, children, onDismiss }: { type: FlashType; children: ComponentChildren; onDismiss?: () => void }) {
  return (
    <div class={`flash flash-${type}`} role={type === "error" ? "alert" : "status"}>
      <div class="flash-body">{children}</div>
      {onDismiss && (
        <button type="button" class="flash-close" aria-label="Dismiss" onClick={onDismiss}>×</button>
      )}
    </div>
  );
}
