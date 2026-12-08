// Demo-day checklist: run `npm run preflight` from the project root before presenting.
// It checks everything the demo depends on and prints a fix for each problem.
// It makes NO AI calls (the free Gemini quota is small), and it changes nothing.
//
// ✅ = fine   ⚠️ = works, but read the note   ❌ = the demo will break: fix this first
import fs from "fs";
import path from "path";
import dotenv from "dotenv";

const ROOT = path.resolve(__dirname, "../..");
const ENV_PATH = path.join(ROOT, "backend/.env");
let failures = 0;

function ok(msg: string) { console.log(`✅ ${msg}`); }
function warn(msg: string, fix: string) { console.log(`⚠️  ${msg}\n     → ${fix}`); }
function fail(msg: string, fix: string) { failures++; console.log(`❌ ${msg}\n     → ${fix}`); }

/** Newest modification time of any file under a folder (to tell if a build is out of date). */
function newestMtime(dir: string): number {
  let newest = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    newest = Math.max(newest, e.isDirectory() ? newestMtime(p) : fs.statSync(p).mtimeMs);
  }
  return newest;
}

async function main() {
  console.log("EduBridge preflight (no AI calls, read-only)\n");

  // 1. Settings file. Checked BEFORE loading app code, because env.ts exits on a bad JWT_SECRET.
  if (!fs.existsSync(ENV_PATH)) {
    fail("backend/.env is missing", "Run: npm run env:setup");
    return;
  }
  dotenv.config({ path: ENV_PATH });
  const jwt = process.env.JWT_SECRET ?? "";
  if (!jwt || jwt.startsWith("change-this")) {
    fail("JWT_SECRET is empty or still the placeholder", "Run: npm run env:setup (or put a long random string in backend/.env)");
    return;
  }
  ok(`backend/.env found, JWT_SECRET set${jwt.length < 32 ? " (short: fine for a demo, use 32+ characters in production)" : ""}`);

  // 2. AI mode. Demo mode is a valid choice for presenting: it never hits a quota.
  const { aiModeSummary, aiEnabled, aiStatusNote } = await import("../src/config/env");
  if (aiEnabled() && !aiStatusNote().endsWith("key loaded.")) warn(aiModeSummary(), "Fix the key in backend/.env, or empty it to present in demo mode.");
  else ok(aiModeSummary());
  if (aiEnabled()) {
    console.log("     (Live mode spends quota. On the free Gemini tier, rehearse in demo mode and keep live calls for the real demo.)");
  }

  // 3. Database: reachable, has the Phase 4 table, and has the demo account.
  const { prisma } = await import("../src/config/prisma");
  try {
    const users = await prisma.user.count();
    ok(`database reachable (${users} user${users === 1 ? "" : "s"})`);
    try {
      await prisma.comprehensionCheck.count();
      ok("comprehension-check table exists");
    } catch {
      fail("the comprehension-check table is missing", "Run: npm run db:setup");
    }
    const demo = await prisma.user.findUnique({ where: { email: "demo@edubridge.test" } });
    if (demo) ok("demo account exists (demo@edubridge.test)");
    else fail("demo account is missing", "Run: npm run seed");
  } catch (e) {
    fail(`database not reachable: ${(e as Error).message.split("\n")[0]}`, "Run: npm run db:setup, then npm run seed");
  } finally {
    await prisma.$disconnect();
  }

  // 4. The offline demo content: the sample file and the prepared Bengali pack still fit together.
  const samplePath = path.join(ROOT, "samples/microcontrollers.txt");
  if (!fs.existsSync(samplePath)) {
    fail("samples/microcontrollers.txt is missing", "Restore it from git: git checkout -- samples/microcontrollers.txt");
  } else {
    const { generateDemoSection } = await import("../src/services/ai/demoContent");
    const { OUTPUT_TYPES } = await import("../src/utils/constants");
    const source = { title: "Microcontrollers", text: fs.readFileSync(samplePath, "utf8") };
    const notReady = OUTPUT_TYPES.filter((t) => generateDemoSection(t, source, "Bengali").status !== "ready");
    if (notReady.length === 0) ok(`Bengali demo pack: all ${OUTPUT_TYPES.length} formats ready for the sample`);
    else fail(`Bengali demo pack not ready for: ${notReady.join(", ")}`, "Run: npm test (it shows exactly what no longer matches)");
  }

  // 5. Builds. Only needed for `npm start`; `npm run dev` doesn't use them.
  const builds: [string, string, string][] = [
    ["frontend", "frontend/dist/index.html", "frontend/src"],
    ["backend", "backend/dist/server.js", "backend/src"],
  ];
  for (const [name, out, src] of builds) {
    const outPath = path.join(ROOT, out);
    if (!fs.existsSync(outPath)) warn(`${name} is not built`, "Only needed for `npm start`. Run: npm run build");
    else if (fs.statSync(outPath).mtimeMs < newestMtime(path.join(ROOT, src))) warn(`${name} build is older than its source code`, "Run: npm run build (only needed for `npm start`)");
    else ok(`${name} build is up to date`);
  }

  console.log(failures ? `\n${failures} problem(s) will break the demo. Fix the ❌ lines above, then run this again.` : "\nReady for the demo.");
}

main()
  .catch((e) => { failures++; console.error("Preflight crashed:", e); })
  .finally(() => { process.exitCode = failures ? 1 : 0; });
