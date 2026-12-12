// Creates .env with a private executive dashboard address and a passcode fingerprint.
//   npm run exec-setup                      make a new random address and passcode
//   npm run exec-setup -- --passcode "..."  use your own passcode (12+ characters)
//   add --force to replace an existing .env
// The passcode itself is printed once and never stored; .env holds only its SHA-256 fingerprint.
import { createHash, randomBytes, randomInt } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const force = args.includes("--force");
const i = args.indexOf("--passcode");
const own = i >= 0 ? args[i + 1] : undefined;

if (own !== undefined && own.length < 12) {
  console.error("Use a passcode of at least 12 characters.");
  process.exit(1);
}
if (existsSync(".env") && !force) {
  console.error(".env already exists. Add --force to replace the executive settings in it.");
  process.exit(1);
}

const words = ["frost", "sleigh", "tinsel", "reindeer", "comet", "holly", "snowfall", "lantern", "glacier", "ember", "aurora", "pinecone"];
const pick = () => words[randomInt(words.length)];
const passcode = own ?? `${pick()}-${pick()}-${randomBytes(4).toString("hex")}-${pick()}`;
const path = `exec-${randomBytes(5).toString("hex")}`;
const hash = createHash("sha256").update(passcode, "utf8").digest("hex");

const keep = existsSync(".env")
  ? readFileSync(".env", "utf8").split(/\r?\n/).filter((l) => l && !/^VITE_ADMIN_(PATH|PASSCODE_SHA256)=/.test(l))
  : [];
writeFileSync(".env", [...keep, `VITE_ADMIN_PATH=${path}`, `VITE_ADMIN_PASSCODE_SHA256=${hash}`, ""].join("\n"));

console.log("Wrote .env (Git ignores it). Send these to executives only:\n");
console.log(`  Dashboard address:  <your site>/#/${path}`);
console.log(`  Passcode:           ${passcode}\n`);
console.log("The passcode is not saved anywhere. Write it down now.");
console.log("Rebuild (npm run build) and redeploy for the change to take effect.");
