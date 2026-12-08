// Final gate before submitting: lists everything still unfinished in the judge-facing documents.
// Run from the project root:  npm run submission-check
// It reads files and git state only. It changes nothing and makes no network calls.
import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { fileURLToPath } from "url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// The documents a judge may open. (LEARNING_LOG.md is your notebook; TRIAL_KIT.md has blanks on purpose.)
const DOCS = ["SUBMISSION.md", "README.md", "DEMO_SCRIPT.md", "TESTING.md", "DEPLOY.md"];
let open = 0;
const todo = (msg) => { open++; console.log(`  ❌ ${msg}`); };
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const lineOf = (text, index) => text.slice(0, index).split("\n").length;

console.log("EduBridge submission check\n");

// 1. TODO markers left in the submission
console.log("1. Unfinished items in SUBMISSION.md");
const sub = read("SUBMISSION.md");
const body = sub.replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, " ")); // ignore the checklist comment, keep line numbers
for (const m of body.matchAll(/⚠️ TODO:?\s*([^|\n]{0,90})/g)) todo(`line ${lineOf(body, m.index)}: ${m[1].trim()}`);
if (!/⚠️ TODO/.test(body)) console.log("  ✅ no TODO markers");

// 2. Links to files in this repository that don't exist (judges click these)
console.log("\n2. Links between documents");
let broken = 0;
for (const f of DOCS) {
  const text = read(f);
  for (const m of text.matchAll(/\]\(([^)#\s]+)(#[^)]*)?\)/g)) {
    const target = m[1];
    if (/^(https?:|mailto:)/.test(target)) continue;
    if (!fs.existsSync(path.join(ROOT, path.dirname(f), target))) {
      broken++;
      todo(`${f} line ${lineOf(text, m.index)}: link to missing file "${target}"`);
    }
  }
}
if (!broken) console.log("  ✅ every link to a project file works");

// 3. Manual tests still without a result (TESTING.md tables: an empty last column)
console.log("\n3. Manual tests without a result (TESTING.md)");
const untested = read("TESTING.md").split("\n").filter((l) => /^\| *[A-Z]\d+ *\|/.test(l) && /\|\s*\|\s*$/.test(l));
if (untested.length) todo(`${untested.length} checklist rows have no result yet (${untested.map((l) => l.split("|")[1].trim()).join(", ")})`);
else console.log("  ✅ every checklist row has a result");
if (/⏳/.test(read("TESTING.md"))) todo("TESTING.md summary still shows ⏳ (not done) areas");

// 4. Git: is everything saved and on GitHub?
console.log("\n4. Git");
const git = (cmd) => { try { return execSync(`git ${cmd}`, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return null; } };
const dirty = git("status --porcelain");
if (dirty) todo(`${dirty.split("\n").length} file(s) changed but not committed`);
else console.log("  ✅ everything is committed");
const branch = git("rev-parse --abbrev-ref HEAD");
const ahead = git("rev-list --count origin/main..HEAD");
if (ahead === null) todo("can't compare with GitHub (origin/main); run git fetch, or push first");
else if (Number(ahead) > 0) todo(`${ahead} commit(s) on '${branch}' are not on GitHub's main yet (see DEPLOY.md step 1)`);
else console.log("  ✅ GitHub's main has all your commits");

console.log(open ? `\n${open} item(s) left before submitting.` : "\n✅ Ready to submit.");
process.exitCode = open ? 1 : 0;
