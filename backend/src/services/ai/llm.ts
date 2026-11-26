// The single doorway to "an AI". Generators call generateStructured() and never need to
// know which provider is behind it. Switch with AI_PROVIDER in backend/.env.
import type { z } from "zod";
import { env } from "../../config/env";
import { generateWithClaude } from "./claudeClient";
import { generateWithGemini } from "./geminiClient";
import type { Effort, SourceDoc } from "./shared";

export async function generateStructured<S extends z.ZodType>(
  schema: S,
  task: string,
  source: SourceDoc,
  effort: Effort = env.aiEffort,
): Promise<z.infer<S>> {
  return env.aiProvider === "gemini"
    ? generateWithGemini(schema, task, source)
    : generateWithClaude(schema, task, source, effort);
}
