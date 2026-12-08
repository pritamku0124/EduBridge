// Anonymous accounts for a learner trial, so students never type their name or email.
// Run from the project root:
//   npm run trial:accounts   creates trial01..trial06 (skips any that exist) and prints login cards
//   npm run trial:delete     deletes every trial account and all its data (after you've reported results)
//
// Emails end in "@trial.invalid": ".invalid" is reserved and can never be a real address,
// and `npm run evidence:trial` counts ONLY these accounts, so your own testing never mixes in.
import bcrypt from "bcryptjs";
import { randomInt } from "crypto";
import { PrismaClient } from "@prisma/client";

export const TRIAL_DOMAIN = "@trial.invalid";
const COUNT = 6; // 3-5 learners plus one spare
const prisma = new PrismaClient();

/** Easy to type on a phone, hard to guess: e.g. "bridge-4821". */
const password = () => `bridge-${randomInt(1000, 10000)}`;

async function create() {
  console.log("\nTrial login cards (print and cut out; one per learner)\n");
  for (let i = 1; i <= COUNT; i++) {
    const n = String(i).padStart(2, "0");
    const email = `trial${n}${TRIAL_DOMAIN}`;
    if (await prisma.user.findUnique({ where: { email } })) {
      console.log(`  Learner ${n}: already exists (password unchanged; run trial:delete to start over)`);
      continue;
    }
    const pw = password();
    await prisma.user.create({
      data: { name: `Learner ${n}`, email, passwordHash: await bcrypt.hash(pw, 10), progress: { create: {} } },
    });
    console.log(`  Learner ${n}   email: ${email}   password: ${pw}`);
  }
  console.log("\nPasswords are shown only now. Keep the cards; don't write learners' real names on them.\n");
}

async function remove() {
  const { count } = await prisma.user.deleteMany({ where: { email: { endsWith: TRIAL_DOMAIN } } });
  console.log(`Deleted ${count} trial account(s), with their materials, packs and check results.`);
}

const command = process.argv[2];
(command === "delete" ? remove() : command === "create" ? create() : Promise.reject(new Error("Use: create | delete")))
  .catch((e) => { console.error(e.message); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
