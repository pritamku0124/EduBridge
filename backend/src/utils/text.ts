// Text clean-up shared by uploads and pasted text.

/** Longest source we keep. ~60k characters ≈ 25 textbook pages. Longer input is cut, and the student is told. */
export const MAX_SOURCE_CHARS = 60_000;
export const MIN_SOURCE_CHARS = 50;

export function cleanText(raw: string): string {
  return raw
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "") // invisible control characters
    .replace(/-\n(?=[a-z])/g, "") // re-join words hyphenated across PDF lines
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Splits study material into readable paragraphs for the Bridge view.
 * - Blank lines separate paragraphs; single line breaks inside one (common in PDFs) become spaces.
 * - Very long paragraphs are cut at sentence ends, so each Bridge row stays short.
 * - Very short pieces (like a heading "Interrupts") are joined to the paragraph after them.
 */
export function splitParagraphs(text: string, minChars = 120, maxChars = 900): string[] {
  const blocks = text.split(/\n\s*\n/).map((b) => b.replace(/\s*\n\s*/g, " ").trim()).filter(Boolean);

  const pieces: string[] = [];
  for (const block of blocks) {
    if (block.length <= maxChars) {
      pieces.push(block);
      continue;
    }
    let current = "";
    for (const sentence of block.split(/(?<=[.!?।])\s+/)) {
      if (current && current.length + sentence.length + 1 > maxChars) {
        pieces.push(current);
        current = sentence;
      } else {
        current = current ? `${current} ${sentence}` : sentence;
      }
    }
    if (current) pieces.push(current);
  }

  const merged: string[] = [];
  let carry = "";
  for (const piece of pieces) {
    const joined = carry ? `${carry} ${piece}` : piece;
    if (joined.length < minChars) carry = joined;
    else {
      merged.push(joined);
      carry = "";
    }
  }
  if (carry) {
    if (merged.length) merged[merged.length - 1] += ` ${carry}`;
    else merged.push(carry);
  }
  return merged;
}

export function limitText(text: string): { text: string; truncated: boolean } {
  if (text.length <= MAX_SOURCE_CHARS) return { text, truncated: false };
  // Cut at the last paragraph break before the limit, so we don't end mid-sentence
  const cut = text.lastIndexOf("\n\n", MAX_SOURCE_CHARS);
  return { text: text.slice(0, cut > MAX_SOURCE_CHARS * 0.8 ? cut : MAX_SOURCE_CHARS).trim(), truncated: true };
}
