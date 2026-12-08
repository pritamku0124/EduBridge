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
