// Executive passcode check against the SHA-256 fingerprint from .env.
import { CONFIG } from "./config";

export async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function passcodeMatches(code: string, fingerprint = CONFIG.adminPasscodeSha256): Promise<boolean> {
  if (!/^[0-9a-f]{64}$/.test(fingerprint)) return false;
  return (await sha256Hex(code)) === fingerprint;
}
