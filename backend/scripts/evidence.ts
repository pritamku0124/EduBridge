// Prints anonymous before/after results for the hackathon submission.
// Run from the project root:  npm run evidence
//
// Only PAIRED checks count (a pack where the learner did both "before" and "after").
// Nothing personal is printed: no names, no emails, no answers. Just scores and languages.
//
// Honest limits (also printed): learners answer the same questions twice, so some gain can
// come from practice alone; small numbers of learners are anecdotal, not proof.
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const pct = (score: number, total: number) => (total ? (100 * score) / total : 0);
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const round = (x: number) => Math.round(x);

async function main() {
  const includeDemoAccount = process.argv.includes("--include-demo-account");
  const rows = await prisma.comprehensionCheck.findMany({
    include: { session: { select: { generatedContent: true, isDemo: true } }, user: { select: { email: true } } },
  });

  // Group by pack: { before, after }
  const packs = new Map<string, { userId: string; language: string; isDemo: boolean; before?: number; after?: number }>();
  for (const r of rows) {
    if (!includeDemoAccount && (r.user.email.endsWith("@edubridge.test") || r.user.email.endsWith("@learnbridge.test"))) continue; // the built-in demo logins (new and old)
    let language = "English";
    try { language = JSON.parse(r.session.generatedContent).explainLanguage ?? "English"; } catch { /* keep default */ }
    const p = packs.get(r.sessionId) ?? { userId: r.userId, language, isDemo: r.session.isDemo };
    p[r.phase === "after" ? "after" : "before"] = pct(r.score, r.total);
    packs.set(r.sessionId, p);
  }
  const paired = [...packs.values()].filter((p) => p.before !== undefined && p.after !== undefined) as
    { userId: string; language: string; isDemo: boolean; before: number; after: number }[];

  console.log("\nEduBridge: before/after comprehension checks");
  console.log("============================================");
  if (paired.length === 0) {
    console.log("No paired checks yet. A learner must do both the 'before' and the 'after' check on a pack.");
    console.log("(The built-in demo account is skipped; run 'npm run evidence:all' to include it, e.g. for testing.)\n");
    return;
  }

  const learners = new Set(paired.map((p) => p.userId)).size;
  const improved = paired.filter((p) => p.after > p.before).length;
  const same = paired.filter((p) => p.after === p.before).length;
  const worse = paired.length - improved - same;
  console.log(`Learners: ${learners}   Packs checked: ${paired.length}`);
  console.log(`Average score BEFORE studying: ${round(avg(paired.map((p) => p.before)))}%`);
  console.log(`Average score AFTER studying:  ${round(avg(paired.map((p) => p.after)))}%`);
  console.log(`Improved: ${improved}   Same: ${same}   Lower: ${worse}`);

  console.log("\nBy explanation language:");
  for (const lang of [...new Set(paired.map((p) => p.language))]) {
    const g = paired.filter((p) => p.language === lang);
    console.log(`  ${lang.padEnd(10)} packs ${String(g.length).padStart(3)}   before ${round(avg(g.map((p) => p.before)))}%  ->  after ${round(avg(g.map((p) => p.after)))}%`);
  }
  const demoPacks = paired.filter((p) => p.isDemo).length;
  if (demoPacks) console.log(`\nNote: ${demoPacks} of these packs used the prepared demo content, not live AI.`);

  console.log("\nHonest limits, please keep these next to the numbers:");
  console.log("- The same questions are answered twice, so part of any gain can come from practice alone.");
  console.log(`- ${learners} learner(s) is ${learners < 30 ? "a small, informal trial: anecdotal evidence, not proof" : "still not a controlled study"}.`);
  console.log("- Learners chose to take part; there was no comparison group.\n");
}

main().finally(() => prisma.$disconnect());
