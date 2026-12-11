import { useNow } from "../hooks";
import { formatCountdown } from "../time";

export function Countdown({ to, prefix }: { to: number; prefix: string }) {
  const t = useNow(1000);
  return (
    <p class="countdown" aria-live="off">
      {prefix} <strong class="countdown-time">{formatCountdown(to - t)}</strong>
    </p>
  );
}
