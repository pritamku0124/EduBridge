// Before/after comprehension check: EduBridge's evidence that a learning pack helps.
//
//   1. BEFORE studying, the learner reads the English original and answers CHECK_SIZE questions.
//      The answers are NOT revealed, or the "after" score would only show they remembered them.
//   2. They study the pack (Bridge, Simple Explanation, ...).
//   3. AFTER, they answer the SAME questions. Now the answers and explanations are shown.
//
// The questions are the first few of the pack's own Quiz, so this costs no extra AI calls.
// The browser sends answers; the server grades them, like the quiz. Each phase can be taken
// once per pack (a database rule), so the evidence can't be inflated by retaking.
import type { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { getUserId } from "../middleware/auth";
import { HttpError } from "../utils/httpError";
import { findOwnedSession } from "../services/learning/sessionStore";
import { quizQuestions } from "./quizController";

export const CHECK_SIZE = 3;

const submitSchema = z.object({
  sessionId: z.string().min(1),
  phase: z.enum(["before", "after"]),
  answers: z.array(z.number().int().min(0).max(3)),
});

async function results(sessionId: string) {
  const rows = await prisma.comprehensionCheck.findMany({
    where: { sessionId },
    select: { phase: true, score: true, total: true, createdAt: true },
  });
  return {
    before: rows.find((r) => r.phase === "before") ?? null,
    after: rows.find((r) => r.phase === "after") ?? null,
  };
}

// GET /api/checks/:sessionId
export async function getCheck(req: Request, res: Response) {
  const session = await findOwnedSession(getUserId(req), String(req.params.sessionId));
  const questions = quizQuestions(session);
  const total = Math.min(CHECK_SIZE, questions?.length ?? 0);
  res.json({ check: { available: total > 0, total, ...(await results(session.id)) } });
}

// POST /api/checks   { sessionId, phase, answers }
export async function submitCheck(req: Request, res: Response) {
  const userId = getUserId(req);
  const { sessionId, phase, answers } = submitSchema.parse(req.body);
  const session = await findOwnedSession(userId, sessionId);
  const questions = quizQuestions(session)?.slice(0, CHECK_SIZE);
  if (!questions?.length) throw new HttpError(404, "This learning pack has no questions to check with. Choose Quiz when you create a pack.");
  if (answers.length !== questions.length) throw new HttpError(400, "Please answer every question.");

  const existing = await results(sessionId);
  if (phase === "after" && !existing.before) throw new HttpError(400, "Take the 'before' check first.");

  const score = questions.reduce((sum, q, i) => sum + (answers[i] === q.correctIndex ? 1 : 0), 0);
  try {
    await prisma.comprehensionCheck.create({ data: { userId, sessionId, phase, score, total: questions.length } });
  } catch (err) {
    // P2002 = the unique rule refused a second row for the same phase
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new HttpError(409, `You've already taken the '${phase}' check for this pack.`);
    }
    throw err;
  }
  res.status(201).json({ check: { available: true, total: questions.length, ...(await results(sessionId)) } });
}
