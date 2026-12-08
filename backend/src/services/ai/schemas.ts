// The exact JSON shape Claude must return for each learning format.
// These schemas are sent to the API as "structured outputs", so responses always match,
// and the frontend has matching TypeScript types in frontend/src/types/learning.ts.
import { z } from "zod";
import type { OutputType } from "../../utils/constants";

export const simpleSchema = z.object({
  title: z.string(),
  overview: z.string(),
  steps: z.array(z.object({ heading: z.string(), explanation: z.string() })),
  keyTerms: z.array(z.object({ term: z.string(), meaning: z.string() })),
  summary: z.string(),
});

export const notesSchema = z.object({
  title: z.string(),
  sections: z.array(z.object({ heading: z.string(), points: z.array(z.string()) })),
  definitions: z.array(z.object({ term: z.string(), definition: z.string() })),
  keyTakeaways: z.array(z.string()),
});

export const audioSchema = z.object({
  script: z.string(),
});

export const examplesSchema = z.object({
  examples: z.array(
    z.object({
      concept: z.string(),
      title: z.string(),
      situation: z.string(),
      steps: z.array(z.string()),
      origin: z.enum(["from_material", "extra"]),
    }),
  ),
});

export const quizSchema = z.object({
  questions: z.array(
    z.object({
      question: z.string(),
      options: z.array(z.string()),
      correctIndex: z.number().int(),
      explanation: z.string(),
    }),
  ),
});

export const vocabularySchema = z.object({
  words: z.array(
    z.object({
      word: z.string(),
      partOfSpeech: z.string(),
      pronunciation: z.string(),
      simpleMeaning: z.string(),
      explanation: z.string(),
      exampleSentence: z.string(),
    }),
  ),
});

export const translationSchema = z.object({
  language: z.string(),
  title: z.string(),
  paragraphs: z.array(z.string()),
  note: z.string(),
});

const termSchema = z.object({ term: z.string(), meaning: z.string() });

/**
 * Bridge, part 1: what the AI returns. Only the paragraph NUMBER, never the original text,
 * so the AI can't change the learner's original words (and we don't pay for re-typing them).
 */
export const bridgeAiSchema = z.object({
  paragraphs: z.array(z.object({ index: z.number().int(), plain: z.string(), terms: z.array(termSchema) })),
});

/** Bridge, part 2: what we store and show. The server adds `original` from the material itself. */
export const bridgeSchema = z.object({
  paragraphs: z.array(z.object({ original: z.string(), plain: z.string(), terms: z.array(termSchema) })),
  note: z.string(),
});

export const OUTPUT_SCHEMAS = {
  bridge: bridgeSchema,
  simple: simpleSchema,
  notes: notesSchema,
  audio: audioSchema,
  examples: examplesSchema,
  quiz: quizSchema,
  vocabulary: vocabularySchema,
  translation: translationSchema,
} satisfies Record<OutputType, z.ZodType>;

export type OutputData = { [K in OutputType]: z.infer<(typeof OUTPUT_SCHEMAS)[K]> };

/** Each selected section is ready, failed (can be retried), or unavailable (e.g. demo mode). */
export type SectionResult =
  | { status: "ready"; data: unknown }
  | { status: "error"; message: string; retryable: boolean }
  | { status: "unavailable"; message: string };

export interface GeneratedContent {
  /** The language the student chose (also the Translation target). */
  language: string;
  /**
   * The language the explaining sections (simple, notes, audio, examples, quiz, vocabulary meanings)
   * were actually written in. Demo mode only has English content. Missing in sessions saved before
   * this field existed: those were always English.
   */
  explainLanguage?: string;
  sections: Partial<Record<OutputType, SectionResult>>;
}
