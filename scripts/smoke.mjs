// Smoke test for a running EduBridge: "does everything a judge will do actually work?"
// Run from the project root:
//   npm run smoke -- https://your-app.onrender.com      (a deployed link)
//   npm run smoke -- http://localhost:4000              (a local production run)
// It logs in with the shared demo account, makes one pack (no AI quota in demo mode), and
// deletes that pack again at the end, so the demo account stays tidy.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const base = (process.argv[2] ?? "").replace(/\/+$/, "");
if (!/^https?:\/\//.test(base)) {
  console.error("Usage: npm run smoke -- https://your-app.onrender.com");
  process.exit(1);
}
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SAMPLE = fs.readFileSync(path.join(ROOT, "samples/microcontrollers.txt"), "utf8");
const DEMO = { email: "demo@edubridge.test", password: "edubridge-demo-2026" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let failures = 0;
const check = (name, ok, detail = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "✅" : "❌"} ${name}${detail ? `  (${detail})` : ""}`);
};
async function api(method, url, body, token) {
  const r = await fetch(base + "/api" + url, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: r.status, data: await r.json().catch(() => null) };
}

console.log(`Smoke test: ${base}\n`);

// 1. Wake it up. Free hosts sleep when idle; the first request can take about a minute.
const started = Date.now();
let health = null;
for (let i = 0; i < 40 && !health; i++) {
  try {
    const r = await api("GET", "/health");
    if (r.status === 200) health = r.data;
  } catch { /* still starting */ }
  if (!health) await sleep(3000);
}
check("server answers /api/health", !!health, `${Math.round((Date.now() - started) / 1000)} s`);
if (!health) process.exit(1);
check("AI mode is DEMO (a public link must not spend quota)", health.aiMode === "demo", `aiMode: ${health.aiMode}`);

// 2. The website itself
const home = await fetch(base + "/");
const html = await home.text();
check("home page loads", home.status === 200 && html.includes('id="root"'));
check("security headers are sent", !!home.headers.get("content-security-policy"));
const deep = await fetch(base + "/library");
check("a deep link (/library) loads the app, not a 404", deep.status === 200 && (await deep.text()).includes('id="root"'));
if (base.startsWith("https://")) check("served over HTTPS", true);

// 3. Logging in, including many judges sharing the demo account
const bad = await api("POST", "/auth/login", { email: DEMO.email, password: "wrong-password" });
check("a wrong password is refused", bad.status === 401, `status ${bad.status}`);
let token = "";
let allIn = true;
for (let i = 0; i < 12; i++) {
  const r = await api("POST", "/auth/login", DEMO);
  if (r.status !== 200) allIn = false;
  token = r.data?.token ?? token;
}
check("12 logins in a row to the demo account all work (only failed attempts are limited)", allIn && !!token);
check("pages need a login", (await api("GET", "/materials")).status === 401);

// 4. The judge's path: sample chapter -> Bengali Bridge + Quiz -> the check
const mat = await api("POST", "/materials/text", { title: "Microcontrollers", text: SAMPLE }, token);
check("sample material is accepted", mat.status === 201 || mat.status === 200, `status ${mat.status}`);
const gen = await api("POST", "/learning/generate", { materialId: mat.data?.material?.id, outputs: ["bridge", "quiz"], language: "Bengali" }, token);
const session = gen.data?.session;
const sections = session?.content?.sections ?? {};
check("Bengali Bridge and Quiz are generated", sections.bridge?.status === "ready" && sections.quiz?.status === "ready",
  `bridge: ${sections.bridge?.status}, quiz: ${sections.quiz?.status}`);
check("the pack is labelled as explained in Bengali", session?.content?.explainLanguage === "Bengali");
const chk = session ? await api("GET", `/checks/${session.id}`, null, token) : { data: null };
check("the before/after check is available", chk.data?.check?.available === true);

// 5. The shared demo account can't be deleted by a visitor
const del = await api("DELETE", "/auth/me", null, token);
check("the shared demo account is protected from deletion", del.status === 403, `status ${del.status}`);

// Tidy up: remove the pack this test made
if (session) await api("DELETE", `/learning/sessions/${session.id}`, null, token);

console.log(failures ? `\n${failures} check(s) failed.` : "\nAll checks passed: the link is ready for judges.");
process.exit(failures ? 1 : 0);
