import { useState } from "preact/hooks";
import { Button } from "./Button";
import { Card } from "./Cards";

/** Shows the participant's backup code so they can move to another phone or browser. */
export function BackupCard({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setCopied(true); } catch { setCopied(false); }
  };
  return (
    <Card>
      <h2 class="card-title">Your backup code</h2>
      <p>
        Your progress is saved in this browser. To keep it safe, copy this code and send it to yourself, for example
        in Telegram Saved Messages. On a new phone, or after clearing your browser, paste it on the sign-up page to carry on.
        It changes as you play, so copy it again after each room. Keep it to yourself: anyone with it can play as you.
      </p>
      <div class="field">
        <label for="backup-code">Backup code</label>
        <textarea id="backup-code" rows={3} readOnly value={code} onFocus={(e) => (e.target as HTMLTextAreaElement).select()} />
      </div>
      <div class="row"><Button onClick={copy}>{copied ? "Copied" : "Copy backup code"}</Button></div>
    </Card>
  );
}
