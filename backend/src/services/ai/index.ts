// Entry point for content generation. The key rule of EduBridge lives here:
// ONLY the selected output types are generated — nothing else is ever requested.
import { aiEnabled } from "../../config/env";
import type { OutputType } from "../../utils/constants";
import { AiError, type SourceDoc } from "./shared";
import { demoExplainLanguage, generateDemoSection } from "./demoContent";
import { GENERATORS } from "./generators";
import type { GeneratedContent, SectionResult } from "./schemas";

export type { GeneratedContent, SectionResult } from "./schemas";

async function runOne(output: OutputType, source: SourceDoc, language: string): Promise<SectionResult> {
  if (output === "translation" && language === "English") {
    return { status: "unavailable", message: "Choose a language other than English to get a translation." };
  }
  if (!aiEnabled()) return generateDemoSection(output, source, language);
  try {
    const data = await GENERATORS[output](source, { language });
    return { status: "ready", data };
  } catch (err) {
    const aiErr = err instanceof AiError ? err : new AiError("Something went wrong while generating.", true);
    return { status: "error", message: aiErr.message, retryable: aiErr.retryable };
  }
}

/** Generates every selected section in parallel. One failure doesn't stop the others. */
export async function generateLearningContent(outputs: OutputType[], source: SourceDoc, language: string) {
  const results = await Promise.all(outputs.map((o) => runOne(o, source, language)));
  // Demo content is English unless a prepared pack exists for this language, so it's never mislabelled.
  const explainLanguage = aiEnabled() ? language : demoExplainLanguage(source, language);
  const content: GeneratedContent = { language, explainLanguage, sections: {} };
  outputs.forEach((o, i) => {
    content.sections[o] = results[i];
  });
  return { content, isDemo: !aiEnabled() };
}

/** Re-runs a single section (the "Retry" button). */
export async function generateSingleSection(output: OutputType, source: SourceDoc, language: string) {
  return runOne(output, source, language);
}
