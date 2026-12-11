import type { ComponentChildren } from "preact";

interface Props {
  variant?: "primary" | "normal" | "link";
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
  children: ComponentChildren;
}

export function Button({ variant = "normal", type = "button", disabled, onClick, children }: Props) {
  return (
    <button type={type} class={variant === "link" ? "btn-link" : `btn btn-${variant}`} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}
