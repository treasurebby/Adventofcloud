import { useState } from "preact/hooks";
import { Character } from "../characters";
import { register } from "../game";
import { navigate } from "../router";
import { Button } from "../ui/Button";
import { Card } from "../ui/Cards";

export function RegisterPage() {
  const [name, setName] = useState("");
  const [matric, setMatric] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [touched, setTouched] = useState(false);
  const trimmed = name.trim();
  const nameOk = trimmed.length >= 2 && trimmed.length <= 30;
  const phoneOk = !phone.trim() || /^\+?[0-9 ()-]{7,20}$/.test(phone.trim());

  const submit = (e: Event) => {
    e.preventDefault();
    setTouched(true);
    if (!nameOk || !phoneOk || !consent) return;
    register({ name: trimmed, matric: matric.trim(), phone: phone.trim() });
    navigate({ name: "home" });
  };

  return (
    <div class="register">
      <Card>
        <div class="register-hero">
          <Character id="cloudy" expression="celebrating" size={120} />
          <div>
            <h1>Welcome to Santa's Cloud Workshop</h1>
            <p>12 rooms, one a day, until Christmas. Learn AWS by solving the workshop's problems, then prove it in a real lab.</p>
          </div>
        </div>
        <form onSubmit={submit} noValidate>
          <div class="field">
            <label for="name">Display name (shown on the leaderboard)</label>
            <input id="name" value={name} maxLength={30} required aria-invalid={touched && !nameOk} onInput={(e) => setName((e.target as HTMLInputElement).value)} />
            {touched && !nameOk && <p class="bad">Use 2 to 30 characters.</p>}
          </div>
          <div class="field">
            <label for="matric">Matric number (optional)</label>
            <input id="matric" value={matric} maxLength={20} onInput={(e) => setMatric((e.target as HTMLInputElement).value)} />
          </div>
          <div class="field">
            <label for="phone">WhatsApp or phone number (optional, so organisers can reach you)</label>
            <input id="phone" type="tel" inputMode="tel" value={phone} maxLength={20} aria-invalid={touched && !phoneOk} onInput={(e) => setPhone((e.target as HTMLInputElement).value)} />
            {touched && !phoneOk && <p class="bad">That does not look like a phone number.</p>}
          </div>
          <p class="notice">
            Organisers can see your name, matric number, phone number and progress to run the challenge.
            Only your name, points and streak appear on the public leaderboard.
          </p>
          <label class="check">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent((e.target as HTMLInputElement).checked)} />
            <span>I understand and agree.</span>
          </label>
          {touched && !consent && <p class="bad">Please tick the box to continue.</p>}
          <div class="row"><Button variant="primary" type="submit">Enter the workshop</Button></div>
        </form>
      </Card>
    </div>
  );
}
