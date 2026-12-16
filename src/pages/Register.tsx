import { useState } from "preact/hooks";
import { register } from "../game";
import { navigate } from "../router";
import { logIn, readBackupCode, setState } from "../store";
import { Button } from "../ui/Button";
import { Card } from "../ui/Cards";

export function RegisterPage({ signingUp }: { signingUp: boolean }) {
  const [restoring, setRestoring] = useState(false);
  const [name, setName] = useState("");
  const [matric, setMatric] = useState("");
  const [telegram, setTelegram] = useState("");
  const [consent, setConsent] = useState(false);
  const [touched, setTouched] = useState(false);
  const [code, setCode] = useState("");
  const [codeBad, setCodeBad] = useState(false);
  const [loginMatric, setLoginMatric] = useState("");
  const [loginBad, setLoginBad] = useState(false);
  const trimmed = name.trim();
  const nameOk = trimmed.length >= 2 && trimmed.length <= 30;
  const matricClean = matric.trim().toUpperCase();
  const matricOk = /^[A-Z0-9/-]{6,15}$/.test(matricClean);
  const telegramOk = !telegram.trim() || /^\+?[0-9 ()-]{7,20}$/.test(telegram.trim());

  const submit = (e: Event) => {
    e.preventDefault();
    setTouched(true);
    if (!nameOk || !matricOk || !telegramOk || !consent) return;
    if (logIn(matricClean)) { navigate({ name: "home" }); return; } // already played on this browser: no duplicate
    register({ name: trimmed, matric: matricClean, phone: telegram.trim() });
    navigate({ name: "home" });
  };

  const login = (e: Event) => {
    e.preventDefault();
    if (logIn(loginMatric)) navigate({ name: "home" });
    else setLoginBad(true);
  };

  const restore = (e: Event) => {
    e.preventDefault();
    const restored = readBackupCode(code);
    if (!restored) { setCodeBad(true); return; }
    setState(() => restored);
    navigate({ name: "profile" });
  };

  const welcome = (
    <>
      <h1>Welcome to Santa’s Cloud Workshop</h1>
      <p>Santa’s workshop is moving to the cloud, and he needs your help. Explore AWS through 12 daily lessons, solve festive challenges, and put your skills to work in hands-on labs.</p>
    </>
  );

  return (
    <div class="register">
      {signingUp ? (
        <Card>
          {welcome}
          <form onSubmit={submit} noValidate>
            <div class="field">
              <label for="name">Display name</label>
              <input id="name" value={name} maxLength={30} required aria-invalid={touched && !nameOk} onInput={(e) => setName((e.target as HTMLInputElement).value)} />
              {touched && !nameOk && <p class="bad">Use 2 to 30 characters.</p>}
            </div>
            <div class="field">
              <label for="matric">Matric number</label>
              <input id="matric" value={matric} maxLength={15} required autoCapitalize="characters" aria-invalid={touched && !matricOk} onInput={(e) => setMatric((e.target as HTMLInputElement).value)} />
              {touched && !matricOk && <p class="bad">Enter your matric number, for example 21CG012345.</p>}
            </div>
            <div class="field">
              <label for="telegram">Telegram number (optional)</label>
              <input id="telegram" type="tel" inputMode="tel" value={telegram} maxLength={20} aria-invalid={touched && !telegramOk} onInput={(e) => setTelegram((e.target as HTMLInputElement).value)} />
              {touched && !telegramOk && <p class="bad">That does not look like a phone number.</p>}
            </div>
            <p class="notice">
              Organisers can see your name, matric number, Telegram number and progress to run the challenge.
              Only your name, points and streak appear on the public leaderboard.
            </p>
            <label class="check">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent((e.target as HTMLInputElement).checked)} />
              <span>I understand and agree.</span>
            </label>
            {touched && !consent && <p class="bad">Please tick the box to continue.</p>}
            <div class="row"><Button variant="primary" type="submit">Sign up</Button></div>
          </form>
        </Card>
      ) : !restoring ? (
        <Card>
          {welcome}
          <form onSubmit={login} noValidate>
            <div class="field">
              <label for="login-matric">Matric number</label>
              <input id="login-matric" value={loginMatric} maxLength={15} autoCapitalize="characters" aria-invalid={loginBad} onInput={(e) => { setLoginMatric((e.target as HTMLInputElement).value); setLoginBad(false); }} />
              {loginBad && <p class="bad">We couldn't find that matric number on this browser.</p>}
            </div>
            <Button variant="primary" type="submit">Sign in</Button>
          </form>
          <div class="account-help">New here? <a href="#/register">Sign up</a></div>
          <Button variant="link" onClick={() => setRestoring(true)}>Restore progress with a backup code</Button>
        </Card>
      ) : (
        <Card>
          <h1>Restore your progress</h1>
          <p>Paste the backup code from your profile to pick up where you left off.</p>
          <form onSubmit={restore} noValidate>
            <div class="field">
              <label for="backup">Backup code</label>
              <textarea id="backup" rows={3} value={code} aria-invalid={codeBad} onInput={(e) => { setCode((e.target as HTMLTextAreaElement).value); setCodeBad(false); }} />
              {codeBad && <p class="bad">That code did not work. Copy the whole code, starting with AOC1-.</p>}
            </div>
            <div class="row">
              <Button variant="primary" type="submit">Restore my progress</Button>
              <Button variant="link" onClick={() => setRestoring(false)}>Back to sign in</Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
