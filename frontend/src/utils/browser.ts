// Small browser helpers with graceful fallbacks.
import { findVoice, speechLang } from "./language";

/** Copy text. navigator.clipboard only works on https or localhost — on a phone using
 *  http://192.168.x.x it's missing, so we fall back to the older execCommand method. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fall through */ }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

/** Save text as a .txt file the student can keep. */
export function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "edubridge";
}

export const speechSupported = typeof window !== "undefined" && "speechSynthesis" in window;

/**
 * Read a short piece of text aloud: vocabulary pronunciation (English) and Bridge rows (any language).
 * Returns false if this device has no voice for that language, so the caller can say so.
 */
export function speak(text: string, rate = 0.9, language = "English"): boolean {
  if (!speechSupported) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = speechLang(language);
  u.rate = rate;
  const voices = window.speechSynthesis.getVoices();
  const voice = findVoice(voices, language);
  if (voice) u.voice = voice;
  window.speechSynthesis.speak(u);
  // An empty list means the voices haven't loaded yet: the browser still tries, so don't warn
  return voices.length === 0 || Boolean(voice);
}
