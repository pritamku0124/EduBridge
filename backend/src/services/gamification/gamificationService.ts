// XP, streaks and achievements. All rewards are decided HERE, on the server, from real activity.
// The browser can never say "give me XP"; it can only report an activity, which we verify.
import { prisma } from "../../config/prisma";
import type { Prisma, UserProgress } from "@prisma/client";

export const XP_RULES = {
  sectionComplete: 10, // finish one learning section
  sessionComplete: 20, // bonus: every section of a learning pack finished
  quizBase: 5, // finish a quiz (first attempt per quiz)
  quizPerCorrect: 2, // + per correct answer (first attempt per quiz)
  audioListened: 5, // listen to the whole audio explanation
} as const;

export const ACHIEVEMENT_TYPES = ["first_lesson", "five_day_streak", "quiz_champion", "vocabulary_explorer", "consistent_learner"] as const;

/** One possible reward. (reason, refId) is unique per user, so each activity pays out only once. */
export interface XpItem {
  amount: number;
  reason: "section_complete" | "session_complete" | "quiz_complete" | "audio_listened";
  refId: string;
}

export interface Reward {
  xpGained: number;
  newAchievements: string[];
}

/** XP items for finishing a section (and the pack bonus if that finished the whole pack). */
export function sectionRewardItems(sessionId: string, section: string, packCompleted: boolean): XpItem[] {
  const items: XpItem[] = [{ amount: XP_RULES.sectionComplete, reason: "section_complete", refId: `${sessionId}:${section}` }];
  if (packCompleted) items.push({ amount: XP_RULES.sessionComplete, reason: "session_complete", refId: sessionId });
  return items;
}

// ---- Dates: streaks count calendar days in the server's local time ----
function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}
function daysBetween(earlier: Date, later: Date): number {
  return Math.round((startOfDay(later) - startOfDay(earlier)) / 86_400_000);
}

/** The streak to SHOW: if the last activity was before yesterday, the streak has lapsed (0). */
export function effectiveStreak(p: Pick<UserProgress, "currentStreak" | "lastActiveDate"> | null, now = new Date()): number {
  if (!p?.lastActiveDate) return 0;
  return daysBetween(p.lastActiveDate, now) <= 1 ? p.currentStreak : 0;
}

export function publicProgress(p: UserProgress | null) {
  return {
    totalXP: p?.totalXP ?? 0,
    currentStreak: effectiveStreak(p),
    longestStreak: p?.longestStreak ?? 0,
    completedLessons: p?.completedLessons ?? 0,
  };
}

/**
 * Records genuine activity in ONE transaction:
 *  1. awards each XP item that hasn't been awarded before,
 *  2. updates total XP, streak and completed-lesson count,
 *  3. unlocks any achievements now earned.
 * `perfectQuiz` lets the quiz route unlock "Quiz Champion".
 */
export async function recordActivity(userId: string, items: XpItem[], opts: { perfectQuiz?: boolean } = {}) {
  return prisma.$transaction(async (tx) => {
    let xpGained = 0;
    let newLessons = 0;
    for (const item of items) {
      const already = await tx.xpEvent.findUnique({
        where: { userId_reason_refId: { userId, reason: item.reason, refId: item.refId } },
      });
      if (already) continue; // this activity was rewarded before: no double XP
      await tx.xpEvent.create({ data: { userId, ...item } });
      xpGained += item.amount;
      if (item.reason === "section_complete") newLessons++;
    }

    let progress = await tx.userProgress.upsert({ where: { userId }, create: { userId }, update: {} });
    if (xpGained > 0) {
      const now = new Date();
      const gap = progress.lastActiveDate ? daysBetween(progress.lastActiveDate, now) : null;
      // same day: keep; next day: +1; first time or a gap: start again at 1 (no penalty beyond that)
      const streak = gap === 0 ? Math.max(progress.currentStreak, 1) : gap === 1 ? progress.currentStreak + 1 : 1;
      progress = await tx.userProgress.update({
        where: { userId },
        data: {
          totalXP: { increment: xpGained },
          completedLessons: { increment: newLessons },
          currentStreak: streak,
          longestStreak: Math.max(progress.longestStreak, streak),
          lastActiveDate: now,
        },
      });
    }

    const newAchievements = await unlockAchievements(tx, userId, progress, opts.perfectQuiz ?? false);
    return { reward: { xpGained, newAchievements } satisfies Reward, progress: publicProgress(progress) };
  });
}

async function unlockAchievements(tx: Prisma.TransactionClient, userId: string, p: UserProgress, perfectQuiz: boolean) {
  const have = new Set((await tx.achievement.findMany({ where: { userId }, select: { achievementType: true } })).map((a) => a.achievementType));
  const earned: string[] = [];
  const check = async (type: (typeof ACHIEVEMENT_TYPES)[number], condition: () => boolean | Promise<boolean>) => {
    if (!have.has(type) && (await condition())) earned.push(type);
  };

  await check("first_lesson", () => p.completedLessons >= 1);
  await check("consistent_learner", () => p.completedLessons >= 10);
  await check("five_day_streak", () => p.currentStreak >= 5);
  await check("quiz_champion", () => perfectQuiz);
  await check("vocabulary_explorer", async () =>
    (await tx.xpEvent.count({ where: { userId, reason: "section_complete", refId: { endsWith: ":vocabulary" } } })) >= 3,
  );

  for (const achievementType of earned) await tx.achievement.create({ data: { userId, achievementType } });
  return earned;
}
