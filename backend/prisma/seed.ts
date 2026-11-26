// Demo data for a reliable hackathon demo: a demo student and the sample Microcontrollers chapter.
// Safe to run many times: existing data is never duplicated or overwritten.
// Run with:  npm run seed   (from the project root)
import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DEMO = { name: "Asha Demo", email: "demo@learnbridge.test", password: "learnbridge-demo-2026" }; // synthetic demo account
const SAMPLE_TITLE = "Microcontrollers: An Introduction";

async function main() {
  let user = await prisma.user.findUnique({ where: { email: DEMO.email } });
  if (user) {
    console.log(`Demo account already exists (${DEMO.email}).`);
  } else {
    user = await prisma.user.create({
      data: { name: DEMO.name, email: DEMO.email, passwordHash: await bcrypt.hash(DEMO.password, 10), progress: { create: {} } },
    });
    console.log(`Created demo account: ${DEMO.email}`);
  }

  const text = fs.readFileSync(path.resolve(__dirname, "../../samples/microcontrollers.txt"), "utf8").trim();
  const existing = await prisma.learningMaterial.findFirst({ where: { userId: user.id, title: SAMPLE_TITLE } });
  if (existing) {
    console.log("Sample material already in the demo Library.");
  } else {
    await prisma.learningMaterial.create({ data: { userId: user.id, title: SAMPLE_TITLE, originalText: text, fileType: "text" } });
    console.log("Added the sample Microcontrollers chapter to the demo Library.");
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
