// Language helpers shared by the Studio, the audio player and pronunciation.
//
// A "BCP 47" code (like "bn-IN") tells the browser and screen readers which language
// some text is in. That decides how a screen reader pronounces it and which
// text-to-speech voice reads it aloud (WCAG 3.1.2 "Language of Parts").

const CODES: Record<string, string> = {
  English: "en-US",
  Hindi: "hi-IN",
  Bengali: "bn-IN",
  Tamil: "ta-IN",
  Telugu: "te-IN",
  Marathi: "mr-IN",
  Kannada: "kn-IN",
  Spanish: "es-ES",
  French: "fr-FR",
  German: "de-DE",
  Arabic: "ar-SA",
  Portuguese: "pt-BR",
  Chinese: "zh-CN",
  Japanese: "ja-JP",
};

/** "Bengali" -> "bn-IN". Unknown names fall back to English. */
export function speechLang(language: string): string {
  return CODES[language] ?? "en-US";
}

/** "Bengali" -> "bn". The short form is what the HTML `lang` attribute needs. */
export function langCode(language: string): string {
  return speechLang(language).split("-")[0];
}

/**
 * The best installed voice for a language, or undefined if the device has none.
 * Prefers an exact region match (bn-IN), then any voice of that language (bn-BD).
 */
export function findVoice(voices: SpeechSynthesisVoice[], language: string): SpeechSynthesisVoice | undefined {
  const full = speechLang(language).toLowerCase();
  const short = langCode(language);
  const norm = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace("_", "-");
  return voices.find((v) => norm(v) === full) ?? voices.find((v) => norm(v).split("-")[0] === short);
}
