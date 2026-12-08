// End-to-end test in a real browser: is the before/after check fair?
//   - before step 1: the learning pack is hidden
//   - after step 1: the Bridge appears (without reloading) and the Quiz stays locked
//   - after step 3: the Quiz opens
//   - "Skip the check" opens the pack and is remembered
// It drives headless Chrome or Edge through the DevTools protocol (no extra packages).
//
// Run from the project root, with the app running in DEMO mode:
//   npm run e2e -- http://localhost:4000           (after npm run build and npm start, FORCE_DEMO_MODE="true")
//   npm run e2e -- https://your-app.onrender.com
// It refuses to run against live AI mode, because it generates packs and would spend quota.
// It creates a throwaway account and deletes it at the end.
import { spawn } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";

const APP = (process.argv[2] ?? "").replace(/\/+$/, "");
if (!/^https?:\/\//.test(APP)) { console.error("Usage: npm run e2e -- http://localhost:4000"); process.exit(1); }
const API = APP + "/api", DBG = 9333;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BROWSER = [process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].find((p) => p && fs.existsSync(p));
if (!BROWSER) { console.error("No Chrome or Edge found. Set CHROME_PATH to the browser's .exe."); process.exit(1); }
const PROFILE = fs.mkdtempSync(path.join(os.tmpdir(), "edubridge-e2e-"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0, fail = 0;
const ok = (name, cond, extra = "") => { cond ? pass++ : fail++; console.log(`${cond ? "✅" : "❌"} ${name}${extra ? "  " + extra : ""}`); };
async function j(method, path, body, token) {
  const r = await fetch(API + path, { method, headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, data: await r.json().catch(() => null) };
}
let health = null;
for (let i = 0; i < 40 && !health; i++) { try { const r = await j("GET", "/health"); if (r.status === 200) health = r.data; } catch {} if (!health) await sleep(3000); }
if (!health) { console.error(`No EduBridge answering at ${APP}`); process.exit(1); }
if (health.aiMode !== "demo") { console.error("The app is in LIVE AI mode. Set FORCE_DEMO_MODE=\"true\" first: this test would spend quota."); process.exit(1); }

const reg = await j("POST", "/auth/register", { name: "E2E Test", email: `e2e${Date.now()}@test.invalid`, password: "e2e-pass-12345" });
const token = reg.data?.token;
if (!token) { console.error("Couldn't create a test account:", reg.status, reg.data); process.exit(1); }
const text = fs.readFileSync(path.join(ROOT, "samples/microcontrollers.txt"), "utf8");
const mat = await j("POST", "/materials/text", { title: "Microcontrollers", text }, token);
async function newSession() {
  const g = await j("POST", "/learning/generate", { materialId: mat.data.material.id, outputs: ["bridge", "quiz"], language: "Bengali" }, token);
  return g.data.session.id;
}
const s1 = await newSession(), s2 = await newSession();

// ---- Chrome over the DevTools protocol ----
const chrome = spawn(BROWSER,
  ["--headless=new", `--remote-debugging-port=${DBG}`, `--user-data-dir=${PROFILE}`, "--no-first-run", "--window-size=1280,900", "about:blank"], { stdio: "ignore" });
let target;
for (let i = 0; i < 40 && !target; i++) { try { target = (await (await fetch(`http://127.0.0.1:${DBG}/json/list`)).json()).find((t) => t.type === "page"); } catch {} await sleep(300); }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pending = new Map(); const errors = [];
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
  if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
});
const cdp = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const evaluate = async (expr) => (await cdp("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true })).result.value;
const go = async (url) => { await cdp("Page.navigate", { url }); await sleep(2500); };
const page = () => evaluate("document.querySelector('main').innerText");
await cdp("Runtime.enable"); await cdp("Page.enable");
await go(APP + "/");
await evaluate(`localStorage.setItem("lb_token", ${JSON.stringify(token)})`);

const BRIDGE_SNIPPET = "হলো একটি ছোট চিপ"; // from the Bridge's simple version of paragraph 1
const answerAll = (prefix) => `(() => { const names = [...new Set([...document.querySelectorAll('input[type=radio][name^="${prefix}"]')].map(r => r.name))];
  names.forEach(n => document.querySelector('input[name="' + n + '"]').click()); return names.length; })()`;
const clickButton = (label) => `(() => { const b = [...document.querySelectorAll('button')].find(b => b.innerText.includes(${JSON.stringify(label)})); if (b) b.click(); return !!b; })()`;

// Step 1 pending: pack hidden
await go(`${APP}/studio/${s1}`);
let t = await page();
ok("step 1: check is shown", t.includes("Step 1 of 3"));
ok("step 1: pack hidden (no Bridge text)", !t.includes(BRIDGE_SNIPPET));
ok("step 1: 'opens after step 1' notice", t.includes("It opens after step 1"));
ok("step 1: section list hidden", !t.includes("sections completed"));

// Do step 1 in the UI
ok("step 1: 3 questions answered", (await evaluate(answerAll("before-q"))) === 3);
ok("step 1: submitted", await evaluate(clickButton("Save my answers")));
await sleep(1500); t = await page();
ok("step 2: Bridge now visible (live, no reload)", t.includes(BRIDGE_SNIPPET));
ok("step 2: quiz locked", t.includes("The quiz opens after step 3"));
ok("step 2: no quiz options visible outside the check", (await evaluate("document.querySelectorAll('#sec-quiz input, #sec-quiz button').length")) === 0);

// Reload keeps the state
await go(`${APP}/studio/${s1}`); t = await page();
ok("step 2 after reload: Bridge visible, quiz still locked", t.includes(BRIDGE_SNIPPET) && t.includes("The quiz opens after step 3"));

// Step 3 in the UI
ok("step 3: opened", await evaluate(clickButton("Check me again")));
await sleep(500);
ok("step 3: answered", (await evaluate(answerAll("after-q"))) === 3);
ok("step 3: submitted", await evaluate(clickButton("See my before and after")));
await sleep(1500); t = await page();
ok("done: before/after shown", t.includes("Your before and after"));
ok("done: quiz unlocked", !t.includes("The quiz opens after step 3"));

// Skip path on a second pack
await go(`${APP}/studio/${s2}`);
ok("skip: pack hidden first", !(await page()).includes(BRIDGE_SNIPPET));
ok("skip: clicked", await evaluate(clickButton("Skip the check")));
await sleep(800); t = await page();
ok("skip: pack open, check gone", t.includes(BRIDGE_SNIPPET) && !t.includes("Step 1 of 3"));
await go(`${APP}/studio/${s2}`); t = await page();
ok("skip: remembered after reload", t.includes(BRIDGE_SNIPPET) && !t.includes("Step 1 of 3"));

const check = await j("GET", `/checks/${s1}`, null, token);
ok("server stored before and after", !!check.data?.check?.before && !!check.data?.check?.after);
ok("no JavaScript errors in the page", errors.length === 0, errors.join(" | "));
await j("DELETE", "/auth/me", null, token); // remove the throwaway account and its data
console.log(`
${pass} passed, ${fail} failed`);
ws.close(); chrome.kill();
try { fs.rmSync(PROFILE, { recursive: true, force: true }); } catch { /* the browser may still hold a file; harmless */ }
process.exit(fail ? 1 : 0);
