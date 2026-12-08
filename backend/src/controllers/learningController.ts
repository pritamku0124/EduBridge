// Learning sessions: generate the selected formats for a material, then view,
// retry failed sections, mark sections complete (earning XP), or delete the session.
import type { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { getUserId } from "../middleware/auth";
import { HttpError } from "../utils/httpError";
import { parseJsonArray } from "../utils/json";
import { LANGUAGES, OUTPUT_TYPES, type OutputType } from "../utils/constants";
import { findOwnedMaterial } from "./materialController";
import { generateLearningContent, generateSingleSection } from "../services/ai";
import { findOwnedSession, markSectionComplete, readContent, toResponse, updateSessionAtomically } from "../services/learning/sessionStore";
import { recordActivity, sectionRewardItems } from "../services/gamification/gamificationService";

const generateSchema = z.object({
  materialId: z.string().min(1, "Please choose a material first."),
  outputs: z.array(z.enum(OUTPUT_TYPES)).min(1, "Please choose at least one learning format."),
  language: z.enum(LANGUAGES).default("English"),
});

const sectionSchema = z.object({ section: z.enum(OUTPUT_TYPES) });

/** Removes duplicates and keeps a fixed, logical order. */
function normalizeOutputs(outputs: OutputType[]): OutputType[] {
  return OUTPUT_TYPES.filter((o) => outputs.includes(o));
}

// POST /api/learning/generate   { materialId, outputs: [...], language }
export async function generate(req: Request, res: Response) {
  const userId = getUserId(req);
  const data = generateSchema.parse(req.body);
  const outputs = normalizeOutputs(data.outputs);
  const material = await findOwnedMaterial(userId, data.materialId);

  const { content, isDemo } = await generateLearningContent(
    outputs,
    { title: material.title, text: material.originalText },
    data.language,
  );

  // If NOTHING succeeded (e.g. bad key, no internet), don't save an empty session to the Library:
  // report the problem so the student can simply press Generate again.
  const results = Object.values(content.sections);
  const firstError = results.find((r) => r?.status === "error");
  if (firstError?.status === "error" && results.every((r) => r?.status === "error")) {
    throw new HttpError(502, firstError.message);
  }

  const session = await prisma.learningSession.create({
    data: {
      userId,
      materialId: material.id,
      selectedOutputs: JSON.stringify(outputs),
      generatedContent: JSON.stringify(content),
      isDemo,
    },
    include: { material: { select: { title: true, fileType: true } } },
  });
  res.status(201).json({ session: toResponse(session) });
}

// GET /api/learning/sessions   — list (without the heavy generated content)
export async function listSessions(req: Request, res: Response) {
  const userId = getUserId(req);
  const sessions = await prisma.learningSession.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { material: { select: { title: true, fileType: true } } },
  });
  res.json({
    sessions: sessions.map((s) => {
      const { content: _content, ...rest } = toResponse(s);
      return rest;
    }),
  });
}

// GET /api/learning/sessions/:id
export async function getSession(req: Request, res: Response) {
  const session = await findOwnedSession(getUserId(req), String(req.params.id));
  res.json({ session: toResponse(session) });
}

// PATCH /api/learning/sessions/:id/complete   { section }  — earns XP the FIRST time only
export async function completeSection(req: Request, res: Response) {
  const userId = getUserId(req);
  const { section } = sectionSchema.parse(req.body);
  const session = await findOwnedSession(userId, String(req.params.id));
  const selected = parseJsonArray(session.selectedOutputs);
  const content = readContent(session);

  if (!selected.includes(section)) throw new HttpError(400, "That format isn't part of this session.");
  if (content.sections[section]?.status !== "ready") throw new HttpError(400, "This section isn't ready yet, so it can't be completed.");
  if (section === "quiz") throw new HttpError(400, "Finish the quiz to complete this section.");

  const { updated, wasNew, packCompleted } = await markSectionComplete(session.id, section);
  const { reward, progress } = wasNew
    ? await recordActivity(userId, sectionRewardItems(session.id, section, packCompleted))
    : { reward: { xpGained: 0, newAchievements: [] }, progress: undefined };
  res.json({ session: toResponse(updated), reward, progress });
}

// POST /api/learning/sessions/:id/retry   { section }  — regenerate one section
export async function retrySection(req: Request, res: Response) {
  const userId = getUserId(req);
  const { section } = sectionSchema.parse(req.body);
  const session = await findOwnedSession(userId, String(req.params.id));
  const selected = parseJsonArray(session.selectedOutputs);
  if (!selected.includes(section)) throw new HttpError(400, "That format isn't part of this session.");

  // Keep the retried section in the same language as the rest of the pack. Sessions saved before
  // `explainLanguage` existed were explained in English; Translation always uses the chosen language.
  const saved = readContent(session);
  const language = section === "translation" ? saved.language : (saved.explainLanguage ?? "English");

  // Slow part (the AI call) happens OUTSIDE the transaction, so the database isn't locked while we wait
  const result = await generateSingleSection(
    section,
    { title: session.material.title, text: session.material.originalText },
    language,
  );
  // Then merge ONLY this section into the latest saved version
  const updated = await updateSessionAtomically(session.id, (content) => {
    content.sections[section] = result;
  });
  res.json({ session: toResponse(updated) });
}

// DELETE /api/learning/sessions/:id
export async function deleteSession(req: Request, res: Response) {
  const session = await findOwnedSession(getUserId(req), String(req.params.id));
  await prisma.learningSession.delete({ where: { id: session.id } });
  res.status(204).end();
}
