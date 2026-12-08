// One generator function per learning format. index.ts calls ONLY the ones the student selected.
import type { OutputType } from "../../utils/constants";
import { generateStructured } from "./llm";
import { AiError, type SourceDoc } from "./shared";
import { TASKS } from "./prompts";
import type { z } from "zod";
import { bridgeAiSchema, OUTPUT_SCHEMAS, type OutputData } from "./schemas";
import { splitParagraphs } from "../../utils/text";
import type { Effort } from "./shared";
import {
  LONG_SENTENCE_WORDS, MAX_AVG_SENTENCE_WORDS, measurable, measurePlainness, plainnessPenalty, wrongScriptWords,
  type PlainnessReport,
} from "../../utils/readability";

/** Translation output is long, so we translate at most this many characters and say so. */
export const TRANSLATION_CHAR_LIMIT = 10_000;

export interface Options {
  language: string;
  /**
   * The AI call. Normally the real one; automated tests pass a fake here, so they can check
   * the server-side logic (guardrails, merging, filtering) without the network or any quota.
   * This pattern is called "dependency injection".
   */
  generate?: typeof generateStructured;
}

const ai = (o: Options) => o.generate ?? generateStructured;

/** The explaining text of a Simple Explanation (headings and key-term labels are short, so they're left out). */
function simpleText(d: OutputData["simple"]): string {
  return [d.overview, ...d.steps.map((s) => s.explanation), d.summary].join("\n");
}

/** What we check on an AI answer, and how bad it is (lower penalty = better). */
interface Review {
  plain: PlainnessReport | null; // null when this format or language isn't measured
  wrongScript: string[];
  ok: boolean;
  penalty: number;
}

function review<T>(d: T, source: SourceDoc, o: Options, toText?: (d: T) => string): Review {
  const plain = toText && measurable(o.language) ? measurePlainness(toText(d), source.text) : null;
  // A word in another script is fine if the learner's own material contains it (e.g. a Hindi chapter).
  const wrongScript = wrongScriptWords(JSON.stringify(d), o.language).filter((w) => !source.text.includes(w));
  const ok = (!plain || plain.ok) && wrongScript.length === 0;
  return { plain, wrongScript, ok, penalty: (plain ? plainnessPenalty(plain) : 0) + wrongScript.length * 10 };
}

function describe(r: Review): string {
  const parts = r.plain ? [`avg ${r.plain.avgSentenceWords} words, ${r.plain.longSentences} long, ${r.plain.copiedSentences.length} copied`] : [];
  if (r.wrongScript.length) parts.push(`${r.wrongScript.length} word(s) in the wrong script`);
  return parts.join(", ") || "ok";
}

function feedbackFor(r: Review, language: string): string {
  const lines = ["", "Your previous attempt had problems:"];
  if (r.plain && !r.plain.ok) {
    lines.push(`- Average sentence length was ${r.plain.avgSentenceWords} words; keep it under ${MAX_AVG_SENTENCE_WORDS}.`);
    if (r.plain.longSentences) lines.push(`- ${r.plain.longSentences} sentences were over ${LONG_SENTENCE_WORDS} words. Split them.`);
    for (const s of r.plain.copiedSentences.slice(0, 3)) lines.push(`- This sentence copies the source; say it in simpler words instead: "${s}"`);
  }
  if (r.wrongScript.length) {
    lines.push(`- These words mix in letters from another alphabet. Write them in normal ${language} script, or as the English word: ${r.wrongScript.slice(0, 5).map((w) => `"${w}"`).join(", ")}`);
  }
  return lines.join("\n");
}

/**
 * Guardrails: the prompt ASKS for plain text in the right script; this CHECKS it.
 * - Every format: no words in the wrong alphabet (e.g. Tamil letters inside Bangla).
 * - Formats with `toText` (Bridge, Simple, Audio): short sentences, nothing copied from the source.
 * If the first answer fails, we ask once more with specific feedback, then keep whichever attempt
 * is better. A failed retry never loses the first answer.
 */
async function generateChecked<S extends z.ZodType>(
  kind: string,
  schema: S,
  task: string,
  source: SourceDoc,
  o: Options,
  toText?: (d: z.infer<S>) => string,
  effort?: Effort,
): Promise<z.infer<S>> {
  const first = await ai(o)(schema, task, source, effort);
  const r1 = review(first, source, o, toText);
  if (r1.ok) return first;
  console.log(`Check failed for ${kind} (${describe(r1)}) - asking for a rewrite`);

  try {
    const second = await ai(o)(schema, task + feedbackFor(r1, o.language), source, effort);
    const r2 = review(second, source, o, toText);
    console.log(`Rewrite of ${kind}: ${describe(r2)}`);
    return r2.penalty <= r1.penalty ? second : first;
  } catch {
    return first; // the AI was busy: the first answer is still useful
  }
}

export async function generateSimpleExplanation(source: SourceDoc, o: Options): Promise<OutputData["simple"]> {
  return generateChecked("simple", OUTPUT_SCHEMAS.simple, TASKS.simple(o), source, o, simpleText);
}

/** The Bridge covers at most this much text (about 3-4 textbook pages), and says so. */
export const BRIDGE_CHAR_LIMIT = 8_000;

/**
 * Bridge: the original paragraphs beside simple explanations.
 * 1. The SERVER splits the material into paragraphs and numbers them.
 * 2. The AI explains each numbered paragraph (plainness-checked like the Simple Explanation).
 * 3. The server pairs each answer with its original paragraph and drops any "term" that isn't
 *    really in that paragraph (it couldn't be highlighted, and might be invented).
 */
export async function generateBridge(source: SourceDoc, o: Options): Promise<OutputData["bridge"]> {
  const all = splitParagraphs(source.text);
  const paragraphs: string[] = [];
  let used = 0;
  for (const p of all) {
    if (paragraphs.length && used + p.length > BRIDGE_CHAR_LIMIT) break;
    paragraphs.push(p);
    used += p.length;
  }
  if (paragraphs.length === 0) throw new AiError("There isn't enough text to build a Bridge.", false);

  const numbered: SourceDoc = { title: source.title, text: paragraphs.map((p, i) => `[${i + 1}] ${p}`).join("\n\n") };
  const answer = await generateChecked("bridge", bridgeAiSchema, TASKS.bridge(o), numbered, o, (d) => d.paragraphs.map((p) => p.plain).join("\n"));

  const byIndex = new Map(answer.paragraphs.map((p) => [p.index, p]));
  const result = paragraphs.map((original, i) => {
    const answer = byIndex.get(i + 1);
    const lower = original.toLowerCase();
    const seen = new Set<string>();
    const terms = (answer?.terms ?? []).filter((t) => {
      const key = t.term.trim().toLowerCase();
      if (!key || key.length > 60 || seen.has(key) || !lower.includes(key)) return false;
      seen.add(key);
      return true;
    });
    return { original, plain: answer?.plain.trim() ?? "", terms };
  });

  const explained = result.filter((p) => p.plain).length;
  if (explained < Math.ceil(result.length * 0.7)) {
    throw new AiError("The Bridge came out incomplete. Please try again.", true);
  }
  const notes: string[] = [];
  if (paragraphs.length < all.length) notes.push(`Showing the first ${paragraphs.length} of ${all.length} paragraphs.`);
  if (explained < result.length) notes.push(`${result.length - explained} paragraph(s) have no simple version yet. Try again to fill them in.`);
  return { paragraphs: result, note: notes.join(" ") };
}

export async function generateNotes(source: SourceDoc, o: Options): Promise<OutputData["notes"]> {
  return generateChecked("notes", OUTPUT_SCHEMAS.notes, TASKS.notes(o), source, o);
}

export async function generateAudioScript(source: SourceDoc, o: Options): Promise<OutputData["audio"]> {
  return generateChecked("audio", OUTPUT_SCHEMAS.audio, TASKS.audio(o), source, o, (d) => d.script);
}

export async function generateExamples(source: SourceDoc, o: Options): Promise<OutputData["examples"]> {
  return generateChecked("examples", OUTPUT_SCHEMAS.examples, TASKS.examples(o), source, o);
}

export async function generateQuiz(source: SourceDoc, o: Options): Promise<OutputData["quiz"]> {
  const result = await generateChecked("quiz", OUTPUT_SCHEMAS.quiz, TASKS.quiz(o), source, o);
  // Double-check what the schema can't express: 4 options and a valid answer index
  const questions = result.questions.filter(
    (q) => q.options.length === 4 && Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < 4,
  );
  if (questions.length === 0) throw new AiError("The quiz didn't come out right. Please try again.", true);
  return { questions };
}

export async function generateVocabulary(source: SourceDoc, o: Options): Promise<OutputData["vocabulary"]> {
  return generateChecked("vocabulary", OUTPUT_SCHEMAS.vocabulary, TASKS.vocabulary(o), source, o);
}

export async function generateTranslation(source: SourceDoc, o: Options): Promise<OutputData["translation"]> {
  const tooLong = source.text.length > TRANSLATION_CHAR_LIMIT;
  const part = tooLong ? { ...source, text: source.text.slice(0, TRANSLATION_CHAR_LIMIT) } : source;
  // Translation needs little reasoning, so low effort keeps it fast and leaves room for long output
  const result = await generateChecked("translation", OUTPUT_SCHEMAS.translation, TASKS.translation(o), part, o, undefined, "low");
  if (tooLong) {
    const extra = `Only the first ${TRANSLATION_CHAR_LIMIT.toLocaleString()} characters were translated.`;
    result.note = result.note ? `${result.note} ${extra}` : extra;
  }
  return result;
}

export const GENERATORS: { [K in OutputType]: (source: SourceDoc, o: Options) => Promise<OutputData[K]> } = {
  bridge: generateBridge,
  simple: generateSimpleExplanation,
  notes: generateNotes,
  audio: generateAudioScript,
  examples: generateExamples,
  quiz: generateQuiz,
  vocabulary: generateVocabulary,
  translation: generateTranslation,
};
