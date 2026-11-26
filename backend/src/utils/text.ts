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

export function limitText(text: string): { text: string; truncated: boolean } {
  if (text.length <= MAX_SOURCE_CHARS) return { text, truncated: false };
  // Cut at the last paragraph break before the limit, so we don't end mid-sentence
  const cut = text.lastIndexOf("\n\n", MAX_SOURCE_CHARS);
  return { text: text.slice(0, cut > MAX_SOURCE_CHARS * 0.8 ? cut : MAX_SOURCE_CHARS).trim(), truncated: true };
}
