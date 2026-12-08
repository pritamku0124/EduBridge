// Quizzes from the student's own learning sessions.
// The browser sends its ANSWERS; the server grades them. A client could fake a score,
// but it can't fake answers that the server checks against the stored questions.
import type { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { getUserId } from "../middleware/auth";
import { HttpError } from "../utils/httpError";
import { parseJsonArray } from "../utils/json";
import { findOwnedSession, markSectionComplete, readContent } from "../services/learning/sessionStore";
import { recordActivity, sectionRewardItems, XP_RULES, type XpItem } from "../services/gamification/gamificationService";
import type { OutputData } from "../services/ai/schemas";

type Question = OutputData["quiz"]["questions"][number];

export function quizQuestions(session: { generatedContent: string; selectedOutputs: string }): Question[] | null {
  if (!parseJsonArray(session.selectedOutputs).includes("quiz")) return null;
  const quiz = readContent(session).sections.quiz;
  return quiz?.status === "ready" ? (quiz.data as OutputData["quiz"]).questions : null;
}

const submitSchema = z.object({
  sessionId: z.string().min(1),
  answers: z.array(z.number().int().min(0).max(3)),
});

// GET /api/quiz   — every quiz the student can practise, with attempts and best score
export async function listQuizzes(req: Request, res: Response) {
  const userId = getUserId(req);
  const sessions = await prisma.learningSession.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { material: { select: { title: true } }, quizAttempts: { select: { score: true, totalQuestions: true } } },
  });
  const quizzes = sessions.flatMap((s) => {
    const questions = quizQuestions(s);
    if (!questions) return [];
    const best = s.quizAttempts.reduce((m, a) => Math.max(m, a.score), -1);
    return [{
      sessionId: s.id,
      title: s.material.title,
      questionCount: questions.length,
      attempts: s.quizAttempts.length,
      bestScore: best >= 0 ? best : null,
      isDemo: s.isDemo,
      createdAt: s.createdAt,
    }];
  });
  res.json({ quizzes });
}

// GET /api/quiz/:sessionId   — the questions (answers included, for instant feedback) + past attempts
export async function getQuiz(req: Request, res: Response) {
  const userId = getUserId(req);
  const session = await findOwnedSession(userId, String(req.params.sessionId));
  const questions = quizQuestions(session);
  if (!questions) throw new HttpError(404, "This learning pack doesn't have a quiz.");
  const attempts = await prisma.quizAttempt.findMany({
    where: { sessionId: session.id },
    orderBy: { completedAt: "desc" },
    select: { score: true, totalQuestions: true, completedAt: true },
  });
  res.json({ quiz: { sessionId: session.id, title: session.material.title, questions, attempts } });
}

// POST /api/quiz/submit   { sessionId, answers: [index, ...] }
export async function submitQuiz(req: Request, res: Response) {
  const userId = getUserId(req);
  const { sessionId, answers } = submitSchema.parse(req.body);
  const session = await findOwnedSession(userId, sessionId);
  const questions = quizQuestions(session);
  if (!questions) throw new HttpError(404, "This learning pack doesn't have a quiz.");
  if (answers.length !== questions.length) throw new HttpError(400, "Please answer every question before submitting.");

  const score = questions.reduce((sum, q, i) => sum + (answers[i] === q.correctIndex ? 1 : 0), 0);
  const total = questions.length;
  const priorAttempts = await prisma.quizAttempt.count({ where: { sessionId } });
  await prisma.quizAttempt.create({ data: { sessionId, score, totalQuestions: total } });

  // Finishing the quiz also completes the Quiz section of the learning pack
  const { wasNew, packCompleted } = await markSectionComplete(sessionId, "quiz");
  const items: XpItem[] = wasNew ? sectionRewardItems(sessionId, "quiz", packCompleted) : [];
  // Quiz XP only for the first attempt, so repeating a quiz can't farm XP (practice is still welcome!)
  if (priorAttempts === 0) {
    items.push({ amount: XP_RULES.quizBase + XP_RULES.quizPerCorrect * score, reason: "quiz_complete", refId: sessionId });
  }
  const { reward, progress } = await recordActivity(userId, items, { perfectQuiz: score === total });

  res.json({
    result: { score, total, percentage: Math.round((score / total) * 100), firstAttempt: priorAttempts === 0 },
    reward,
    progress,
  });
}
