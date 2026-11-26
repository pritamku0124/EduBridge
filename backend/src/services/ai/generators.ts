// One generator function per learning format. index.ts calls ONLY the ones the student selected.
import type { OutputType } from "../../utils/constants";
import { generateStructured } from "./llm";
import { AiError, type SourceDoc } from "./shared";
import { TASKS } from "./prompts";
import { OUTPUT_SCHEMAS, type OutputData } from "./schemas";

/** Translation output is long, so we translate at most this many characters and say so. */
export const TRANSLATION_CHAR_LIMIT = 10_000;

interface Options {
  language: string;
}

export async function generateSimpleExplanation(source: SourceDoc, o: Options): Promise<OutputData["simple"]> {
  return generateStructured(OUTPUT_SCHEMAS.simple, TASKS.simple(o), source);
}

export async function generateNotes(source: SourceDoc, o: Options): Promise<OutputData["notes"]> {
  return generateStructured(OUTPUT_SCHEMAS.notes, TASKS.notes(o), source);
}

export async function generateAudioScript(source: SourceDoc, o: Options): Promise<OutputData["audio"]> {
  return generateStructured(OUTPUT_SCHEMAS.audio, TASKS.audio(o), source);
}

export async function generateExamples(source: SourceDoc, o: Options): Promise<OutputData["examples"]> {
  return generateStructured(OUTPUT_SCHEMAS.examples, TASKS.examples(o), source);
}

export async function generateQuiz(source: SourceDoc, o: Options): Promise<OutputData["quiz"]> {
  const result = await generateStructured(OUTPUT_SCHEMAS.quiz, TASKS.quiz(o), source);
  // Double-check what the schema can't express: 4 options and a valid answer index
  const questions = result.questions.filter(
    (q) => q.options.length === 4 && Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < 4,
  );
  if (questions.length === 0) throw new AiError("The quiz didn't come out right. Please try again.", true);
  return { questions };
}

export async function generateVocabulary(source: SourceDoc, o: Options): Promise<OutputData["vocabulary"]> {
  return generateStructured(OUTPUT_SCHEMAS.vocabulary, TASKS.vocabulary(o), source);
}

export async function generateTranslation(source: SourceDoc, o: Options): Promise<OutputData["translation"]> {
  const tooLong = source.text.length > TRANSLATION_CHAR_LIMIT;
  const part = tooLong ? { ...source, text: source.text.slice(0, TRANSLATION_CHAR_LIMIT) } : source;
  // Translation needs little reasoning, so low effort keeps it fast and leaves room for long output
  const result = await generateStructured(OUTPUT_SCHEMAS.translation, TASKS.translation(o), part, "low");
  if (tooLong) {
    const extra = `Only the first ${TRANSLATION_CHAR_LIMIT.toLocaleString()} characters were translated.`;
    result.note = result.note ? `${result.note} ${extra}` : extra;
  }
  return result;
}

export const GENERATORS: { [K in OutputType]: (source: SourceDoc, o: Options) => Promise<OutputData[K]> } = {
  simple: generateSimpleExplanation,
  notes: generateNotes,
  audio: generateAudioScript,
  examples: generateExamples,
  quiz: generateQuiz,
  vocabulary: generateVocabulary,
  translation: generateTranslation,
};
