// Rough, explainable measures of how heavy a text is to read. Used by the Bridge's
// "Reading load" panel to compare the original with the simple version.
//
// - Sentence length works for any language that puts spaces between words (English, Bangla, Hindi...).
// - Flesch Reading Ease is a standard English formula (higher = easier, 0-100). It counts
//   syllables, so it only makes sense for English text.

export interface ReadingStats {
  sentences: number;
  avgSentenceWords: number;
  longSentences: number; // over 25 words
  flesch: number | null; // English only
}

function splitSentences(text: string): string[] {
  return text.split(/(?<=[.!?।])\s+|\n+/).map((s) => s.trim()).filter((s) => /[\p{L}\p{N}]/u.test(s));
}

function wordsOf(text: string): string[] {
  return text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
}

/** Estimated English syllables: groups of vowels, minus a silent final "e". Good enough for an average. */
export function syllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const groups = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "").match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups?.length ?? 1);
}

export function readingStats(text: string, language: string): ReadingStats {
  const sentences = splitSentences(text);
  const words = wordsOf(text);
  const lengths = sentences.map((s) => wordsOf(s).length);
  const avg = sentences.length ? words.length / sentences.length : 0;
  let flesch: number | null = null;
  if (language === "English" && words.length && sentences.length) {
    const perWord = words.reduce((n, w) => n + syllables(w), 0) / words.length;
    flesch = Math.round(Math.min(100, Math.max(0, 206.835 - 1.015 * avg - 84.6 * perWord)));
  }
  return {
    sentences: sentences.length,
    avgSentenceWords: Math.round(avg * 10) / 10,
    longSentences: lengths.filter((n) => n > 25).length,
    flesch,
  };
}

/** Plain-words meaning of a Flesch score (standard bands). */
export function fleschLabel(score: number): string {
  if (score >= 80) return "easy";
  if (score >= 60) return "plain English";
  if (score >= 50) return "fairly difficult";
  if (score >= 30) return "difficult";
  return "very difficult (university level)";
}
