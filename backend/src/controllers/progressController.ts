// Progress dashboard data + the one activity the browser reports directly (finishing the audio).
import type { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { getUserId } from "../middleware/auth";
import { HttpError } from "../utils/httpError";
import { parseJsonArray } from "../utils/json";
import { findOwnedSession, markSectionComplete, readContent, toResponse } from "../services/learning/sessionStore";
import { publicProgress, recordActivity, sectionRewardItems, XP_RULES, type XpItem } from "../services/gamification/gamificationService";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const REASON_LABEL: Record<string, string> = {
  section_complete: "Completed a section",
  session_complete: "Finished a whole learning pack",
  quiz_complete: "Finished a quiz",
  audio_listened: "Listened to an audio explanation",
};

const SECTION_LABEL: Record<string, string> = {
  simple: "Simple Explanation", notes: "Notes", audio: "Audio", examples: "Examples",
  quiz: "Quiz", vocabulary: "Vocabulary", translation: "Translation",
};

// GET /api/progress
export async function getProgress(req: Request, res: Response) {
  const userId = getUserId(req);
  const progress = await prisma.userProgress.findUnique({ where: { userId } });

  // XP per day for the last 7 days (today last)
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6);
  const events = await prisma.xpEvent.findMany({ where: { userId, createdAt: { gte: start } }, select: { amount: true, createdAt: true } });
  const weekly = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const xp = events
      .filter((e) => e.createdAt.getFullYear() === day.getFullYear() && e.createdAt.getMonth() === day.getMonth() && e.createdAt.getDate() === day.getDate())
      .reduce((sum, e) => sum + e.amount, 0);
    return { day: i === 6 ? "Today" : DAY_NAMES[day.getDay()], xp };
  });

  // Quiz accuracy across all attempts
  const attempts = await prisma.quizAttempt.findMany({ where: { session: { userId } }, select: { score: true, totalQuestions: true } });
  const answered = attempts.reduce((s, a) => s + a.totalQuestions, 0);
  const correct = attempts.reduce((s, a) => s + a.score, 0);

  // Recent history with the material's title
  const recent = await prisma.xpEvent.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 15 });
  const sessionIds = [...new Set(recent.map((e) => e.refId.split(":")[0]))];
  const sessions = await prisma.learningSession.findMany({
    where: { id: { in: sessionIds }, userId },
    select: { id: true, material: { select: { title: true } } },
  });
  const titleOf = new Map(sessions.map((s) => [s.id, s.material.title]));
  const history = recent.map((e) => {
    const [sessionId, section] = e.refId.split(":");
    return {
      label: section ? `${REASON_LABEL[e.reason] ?? e.reason}: ${SECTION_LABEL[section] ?? section}` : REASON_LABEL[e.reason] ?? e.reason,
      title: titleOf.get(sessionId) ?? "A deleted material",
      xp: e.amount,
      createdAt: e.createdAt,
    };
  });

  const achievements = await prisma.achievement.findMany({ where: { userId }, orderBy: { unlockedAt: "asc" }, select: { achievementType: true, unlockedAt: true } });
  const totalEvents = await prisma.xpEvent.count({ where: { userId } });

  res.json({
    progress: publicProgress(progress),
    weekly,
    quiz: { attempts: attempts.length, accuracy: answered ? Math.round((correct / answered) * 100) : null },
    history,
    achievements,
    hasActivity: totalEvents > 0,
  });
}

// GET /api/progress/achievements
export async function getAchievements(req: Request, res: Response) {
  const achievements = await prisma.achievement.findMany({
    where: { userId: getUserId(req) },
    orderBy: { unlockedAt: "asc" },
    select: { achievementType: true, unlockedAt: true },
  });
  res.json({ achievements });
}

// POST /api/progress/xp   { activity: "audio_listened", sessionId }
// Not "give me N XP": the browser reports an activity, and the server checks it is real.
const activitySchema = z.object({ activity: z.literal("audio_listened"), sessionId: z.string().min(1) });

export async function recordXp(req: Request, res: Response) {
  const userId = getUserId(req);
  const { sessionId } = activitySchema.parse(req.body);
  const session = await findOwnedSession(userId, sessionId);
  const hasAudio = parseJsonArray(session.selectedOutputs).includes("audio") && readContent(session).sections.audio?.status === "ready";
  if (!hasAudio) throw new HttpError(400, "This learning pack has no audio explanation.");

  // Listening to the end also completes the Audio section (like finishing the quiz completes the Quiz)
  const { updated, wasNew, packCompleted } = await markSectionComplete(session.id, "audio");
  const items: XpItem[] = [
    ...(wasNew ? sectionRewardItems(session.id, "audio", packCompleted) : []),
    { amount: XP_RULES.audioListened, reason: "audio_listened", refId: session.id },
  ];
  const { reward, progress } = await recordActivity(userId, items);
  res.json({ reward, progress, session: toResponse(updated) });
}
