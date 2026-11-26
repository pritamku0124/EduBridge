// Reading and safely updating learning sessions. Shared by the learning and quiz controllers.
import type { LearningMaterial, LearningSession } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { HttpError } from "../../utils/httpError";
import { parseJsonArray } from "../../utils/json";
import type { OutputType } from "../../utils/constants";
import type { GeneratedContent } from "../ai";

export function readContent(session: Pick<LearningSession, "generatedContent">): GeneratedContent {
  try {
    return JSON.parse(session.generatedContent) as GeneratedContent;
  } catch {
    return { language: "English", sections: {} };
  }
}

/** A session is complete when every section that was generated successfully is marked complete. */
export function computeStatus(selected: string[], content: GeneratedContent, completed: string[]) {
  const ready = selected.filter((s) => content.sections[s as OutputType]?.status === "ready");
  return ready.length > 0 && ready.every((s) => completed.includes(s)) ? "completed" : "in_progress";
}

export function toResponse(session: LearningSession & { material: Pick<LearningMaterial, "title" | "fileType"> }) {
  return {
    id: session.id,
    materialId: session.materialId,
    title: session.material.title,
    fileType: session.material.fileType,
    selectedOutputs: parseJsonArray(session.selectedOutputs),
    completedSections: parseJsonArray(session.completedSections),
    completionStatus: session.completionStatus,
    isDemo: session.isDemo,
    content: readContent(session),
    createdAt: session.createdAt,
  };
}

/** Only the owner can load a session; anyone else gets a plain 404. */
export async function findOwnedSession(userId: string, id: string) {
  const session = await prisma.learningSession.findFirst({
    where: { id, userId },
    include: { material: { select: { title: true, fileType: true, originalText: true } } },
  });
  if (!session) throw new HttpError(404, "We couldn't find that learning session.");
  return session;
}

/**
 * Read-modify-write inside ONE database transaction, always starting from the LATEST saved row.
 * Without this, two quick actions (e.g. two "Try again" clicks) each read the old session and
 * the last write silently wipes out the other's change — a "lost update".
 */
export async function updateSessionAtomically(sessionId: string, change: (content: GeneratedContent, completed: string[]) => void) {
  return prisma.$transaction(async (tx) => {
    const latest = await tx.learningSession.findUniqueOrThrow({ where: { id: sessionId } });
    const content = readContent(latest);
    const completed = parseJsonArray(latest.completedSections);
    change(content, completed);
    return tx.learningSession.update({
      where: { id: sessionId },
      data: {
        generatedContent: JSON.stringify(content),
        completedSections: JSON.stringify(completed),
        completionStatus: computeStatus(parseJsonArray(latest.selectedOutputs), content, completed),
      },
      include: { material: { select: { title: true, fileType: true } } },
    });
  });
}

/** Marks one section complete. Tells the caller whether it was NEW and whether the whole pack is now done. */
export async function markSectionComplete(sessionId: string, section: OutputType) {
  let wasNew = false;
  const updated = await updateSessionAtomically(sessionId, (_content, completed) => {
    if (!completed.includes(section)) {
      completed.push(section);
      wasNew = true;
    }
  });
  return { updated, wasNew, packCompleted: updated.completionStatus === "completed" };
}
