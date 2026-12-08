// Simple, explainable measurements of "how easy is this text to read?".
// Pure functions (no AI, no database), so they're easy to test and reuse.
//
// Works for English and for languages that put spaces between words (Bangla, Hindi, Tamil...).
// It does NOT work well for Chinese or Japanese, which don't use spaces; for those the
// sentence-length check is skipped (see `measurable`).

/** Splits text into sentences. "।" is the Bangla/Hindi full stop (danda). */
export function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?।])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => /[\p{L}\p{N}]/u.test(s));
}

/** Words in a sentence: space-separated chunks containing at least one letter or digit. */
export function wordsOf(text: string): string[] {
  return text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
}

/** Lower-case words with punctuation removed, so "Chip," and "chip" match. */
function normalisedWords(text: string): string[] {
  return wordsOf(text)
    .map((w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ""))
    .filter(Boolean);
}

/** Every run of `n` consecutive words ("shingles"). Two texts sharing one has copied a phrase. */
function shingles(words: string[], n: number): Set<string> {
  const out = new Set<string>();
  for (let i = 0; i + n <= words.length; i++) out.add(words.slice(i, i + n).join(" "));
  return out;
}

/** How long a copied phrase must be to count as "copied from the source". */
export const COPY_PHRASE_WORDS = 8;
/** Target from the prompt is 15; we allow a little slack before asking for a rewrite. */
export const MAX_AVG_SENTENCE_WORDS = 18;
/** Sentences this long are hard for a struggling reader, whatever the average. */
export const LONG_SENTENCE_WORDS = 25;

export interface PlainnessReport {
  sentences: number;
  avgSentenceWords: number;
  longSentences: number;
  /** Output sentences that contain an 8-word phrase taken directly from the source. */
  copiedSentences: string[];
  ok: boolean;
}

export function measurePlainness(output: string, source: string): PlainnessReport {
  const sentences = splitSentences(output);
  const lengths = sentences.map((s) => wordsOf(s).length);
  const total = lengths.reduce((a, b) => a + b, 0);
  const avgSentenceWords = sentences.length ? Math.round((total / sentences.length) * 10) / 10 : 0;
  const longSentences = lengths.filter((n) => n > LONG_SENTENCE_WORDS).length;

  const sourcePhrases = shingles(normalisedWords(source), COPY_PHRASE_WORDS);
  const copiedSentences = sentences.filter((s) => {
    const own = shingles(normalisedWords(s), COPY_PHRASE_WORDS);
    for (const p of own) if (sourcePhrases.has(p)) return true;
    return false;
  });

  // No copied sentences at all: 8 identical words in a row is rarely an accident, and a learner
  // who couldn't read the original can't read a copied sentence either.
  const ok = avgSentenceWords <= MAX_AVG_SENTENCE_WORDS && copiedSentences.length === 0 && longSentences <= 1;
  return { sentences: sentences.length, avgSentenceWords, longSentences, copiedSentences, ok };
}

/** Lower is better. Used to keep the better of two attempts. */
export function plainnessPenalty(r: PlainnessReport): number {
  return r.copiedSentences.length * 10 + r.longSentences * 3 + Math.max(0, r.avgSentenceWords - MAX_AVG_SENTENCE_WORDS);
}

/** Chinese and Japanese don't separate words with spaces, so word counts mean nothing there. */
export function measurable(language: string): boolean {
  return language !== "Chinese" && language !== "Japanese";
}

// ---------- Script check ----------
// Found in a live test (Phase 8): a Bangla answer contained a word made of Tamil and Malayalam
// letters. Indian scripts sit next to each other in Unicode, and a model can slip between them.

/** The Unicode block of each Indian script, by the language names the app offers. */
const INDIC_BLOCKS: Record<string, [number, number]> = {
  Hindi: [0x0900, 0x097f], Marathi: [0x0900, 0x097f], Nepali: [0x0900, 0x097f],
  Bengali: [0x0980, 0x09ff], Assamese: [0x0980, 0x09ff],
  Punjabi: [0x0a00, 0x0a7f], Gujarati: [0x0a80, 0x0aff], Odia: [0x0b00, 0x0b7f],
  Tamil: [0x0b80, 0x0bff], Telugu: [0x0c00, 0x0c7f], Kannada: [0x0c80, 0x0cff],
  Malayalam: [0x0d00, 0x0d7f], Sinhala: [0x0d80, 0x0dff],
};
/** All Indian scripts together. */
const INDIC_RANGE: [number, number] = [0x0900, 0x0dff];
/** The danda "।" and double danda "॥" live in the Devanagari block but every Indian script uses them. */
const SHARED_MARKS = new Set([0x0964, 0x0965]);

/**
 * Words written (partly) in the WRONG Indian script for `language`.
 * Bangla text may contain English words (Latin letters are fine); it must not contain Tamil letters.
 * For a language without its own Indian script (English, Spanish...), any Indian letter is wrong.
 */
export function wrongScriptWords(text: string, language: string): string[] {
  const own = INDIC_BLOCKS[language];
  const wrong = (cp: number) =>
    cp >= INDIC_RANGE[0] && cp <= INDIC_RANGE[1] && !SHARED_MARKS.has(cp) && !(own && cp >= own[0] && cp <= own[1]);
  const found = new Set<string>();
  for (const word of text.split(/[\s"',.:;!?()[\]{}]+/)) {
    if ([...word].some((c) => wrong(c.codePointAt(0)!))) found.add(word);
  }
  return [...found];
}
