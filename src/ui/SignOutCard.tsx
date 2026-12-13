import { useState } from "preact/hooks";
import { navigate } from "../router";
import { freshState, setState } from "../store";
import { flushQueue } from "../sync";
import { Button } from "./Button";
import { Card } from "./Cards";

/** Signs out of this browser: sends any waiting results, then wipes the progress saved here. The backup code brings it back. */
export function SignOutCard() {
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const signOut = async () => {
    if (!saved) return;
    setBusy(true);
    try { await flushQueue(); } catch { /* results stay in the backup code */ }
    setState(() => freshState());
    navigate({ name: "register" });
  };
  return (
    <Card>
      <h2 class="card-title">Sign out of this browser</h2>
      <p>
        Use this on a shared or borrowed phone or computer. It removes your progress from this browser only.
        Your points stay on the leaderboard, and your backup code brings everything back.
      </p>
      <label class="check">
        <input type="checkbox" checked={saved} onChange={(e) => setSaved((e.target as HTMLInputElement).checked)} />
        <span>I have copied my backup code above and saved it somewhere safe.</span>
      </label>
      <div class="row"><Button onClick={signOut} disabled={!saved || busy}>{busy ? "Signing out…" : "Sign out"}</Button></div>
    </Card>
  );
}
