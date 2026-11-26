// Learning materials: upload a file or paste text -> extract and clean the text -> save.
// Every query includes userId, so students can only ever see their own materials.
import type { Request, Response } from "express";
import { z } from "zod";
import type { LearningMaterial } from "@prisma/client";
import { prisma } from "../config/prisma";
import { getUserId } from "../middleware/auth";
import { HttpError } from "../utils/httpError";
import { detectKind, kindFromMime } from "../utils/fileSignature";
import { cleanText, limitText, MAX_SOURCE_CHARS, MIN_SOURCE_CHARS } from "../utils/text";
import { parseJsonArray } from "../utils/json";
import { extractPdfText } from "../services/pdf/pdfService";
import { extractImageText } from "../services/ocr/ocrService";

const titleSchema = z.string().trim().max(120, "Please use a shorter title (120 characters max).");

const textSchema = z.object({
  title: titleSchema.min(1, "Please give your material a title."),
  text: z
    .string()
    .trim()
    .min(MIN_SOURCE_CHARS, `Please add a bit more text (at least ${MIN_SOURCE_CHARS} characters).`)
    .max(MAX_SOURCE_CHARS, `That's a lot of text! Please paste at most ${MAX_SOURCE_CHARS.toLocaleString()} characters, for example one chapter at a time.`),
});

/** What lists and upload responses send back (no full text). */
function toSummary(m: LearningMaterial, extra: { truncated?: boolean } = {}) {
  return {
    id: m.id,
    title: m.title,
    fileType: m.fileType,
    charCount: m.originalText.length,
    preview: m.originalText.slice(0, 500),
    createdAt: m.createdAt,
    truncated: extra.truncated ?? false,
  };
}

function titleFromFileName(name: string): string {
  const base = name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
  return (base.charAt(0).toUpperCase() + base.slice(1)).slice(0, 120) || "Untitled material";
}

/** Finds a material only if it belongs to this user; otherwise 404 (we don't reveal that it exists). */
export async function findOwnedMaterial(userId: string, id: string) {
  const material = await prisma.learningMaterial.findFirst({ where: { id, userId } });
  if (!material) throw new HttpError(404, "We couldn't find that material.");
  return material;
}

// POST /api/materials/upload   (multipart: file + optional title)
export async function uploadMaterial(req: Request, res: Response) {
  const userId = getUserId(req);
  const file = req.file;
  if (!file) throw new HttpError(400, "Please choose a file to upload.");

  // The browser's claimed type and the file's real first bytes must agree
  const claimed = kindFromMime(file.mimetype);
  const actual = detectKind(file.buffer);
  if (!claimed || claimed !== actual) {
    throw new HttpError(400, "This file doesn't look like a real PDF, image or text file. Please try another file.");
  }

  let raw = "";
  try {
    if (actual === "pdf") raw = (await extractPdfText(file.buffer)).text;
    else if (actual === "image") raw = await extractImageText(file.buffer);
    else raw = file.buffer.toString("utf8");
  } catch (err) {
    console.error("Text extraction failed:", err);
    throw new HttpError(422, actual === "image"
      ? "We couldn't read text from that image. Check your internet connection (the text reader downloads its language data the first time) and try again."
      : "We couldn't read that file. It may be damaged or password-protected.");
  }

  const cleaned = cleanText(raw);
  if (cleaned.length < MIN_SOURCE_CHARS) {
    throw new HttpError(422, actual === "pdf"
      ? "We couldn't find readable text in this PDF. If it's a scanned document, upload a clear photo of the page instead."
      : "We couldn't find enough readable text. Try a clearer, well-lit photo, or paste the text instead.");
  }

  const { text, truncated } = limitText(cleaned);
  const titleInput = titleSchema.parse(typeof req.body?.title === "string" ? req.body.title : "");
  const material = await prisma.learningMaterial.create({
    data: { userId, title: titleInput || titleFromFileName(file.originalname), originalText: text, fileType: actual },
  });
  res.status(201).json({ material: toSummary(material, { truncated }) });
}

// POST /api/materials/text   { title, text }
export async function createTextMaterial(req: Request, res: Response) {
  const userId = getUserId(req);
  const data = textSchema.parse(req.body);
  const originalText = cleanText(data.text);

  // Same title + same text already saved? Reuse it instead of filling the Library with copies
  // (e.g. clicking "Try a sample" several times).
  const existing = await prisma.learningMaterial.findFirst({ where: { userId, title: data.title, originalText } });
  if (existing) {
    res.status(200).json({ material: toSummary(existing) });
    return;
  }

  const material = await prisma.learningMaterial.create({
    data: { userId, title: data.title, originalText, fileType: "text" },
  });
  res.status(201).json({ material: toSummary(material) });
}

// GET /api/materials   — newest first, each with its learning sessions (for the Library)
export async function listMaterials(req: Request, res: Response) {
  const userId = getUserId(req);
  const materials = await prisma.learningMaterial.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      sessions: {
        orderBy: { createdAt: "desc" },
        select: { id: true, selectedOutputs: true, completedSections: true, completionStatus: true, isDemo: true, createdAt: true },
      },
    },
  });
  res.json({
    materials: materials.map((m) => ({
      ...toSummary(m),
      sessions: m.sessions.map((s) => ({
        ...s,
        selectedOutputs: parseJsonArray(s.selectedOutputs),
        completedSections: parseJsonArray(s.completedSections),
      })),
    })),
  });
}

// GET /api/materials/:id   — includes the full extracted text
export async function getMaterial(req: Request, res: Response) {
  const material = await findOwnedMaterial(getUserId(req), String(req.params.id));
  res.json({ material: { ...toSummary(material), originalText: material.originalText } });
}

// DELETE /api/materials/:id   — also deletes its sessions and quiz attempts (cascade)
export async function deleteMaterial(req: Request, res: Response) {
  const material = await findOwnedMaterial(getUserId(req), String(req.params.id));
  await prisma.learningMaterial.delete({ where: { id: material.id } });
  res.status(204).end();
}
