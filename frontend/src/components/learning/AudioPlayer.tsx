// Text-to-speech player using the browser's built-in voice (Web Speech API) — free, no server needed.
// The script is spoken one sentence at a time:
//   • avoids a Chrome bug that stops long speech after ~15 seconds,
//   • gives us progress ("sentence 3 of 12") and a highlighted transcript (the text alternative).
import { useCallback, useEffect, useRef, useState } from "react";
import { Info, Pause, Play, RotateCcw, VolumeX } from "lucide-react";
import { speechSupported } from "../../utils/browser";
import { findVoice, langCode, speechLang } from "../../utils/language";
import { Button } from "../common/Button";
import { ProgressBar } from "../common/ui";

type Status = "idle" | "playing" | "paused" | "done";
const SPEEDS = [0.75, 1, 1.25, 1.5];

// "।" is the Bangla/Hindi full stop (danda), so sentences in those languages split correctly too.
function splitSentences(text: string): string[] {
  return text.replace(/\s+/g, " ").split(/(?<=[.!?।])\s+/).map((s) => s.trim()).filter(Boolean);
}

/** The device's installed voices. Chrome loads them a moment after the page, then fires "voiceschanged". */
function useVoices(): SpeechSynthesisVoice[] {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => (speechSupported ? window.speechSynthesis.getVoices() : []));
  useEffect(() => {
    if (!speechSupported) return;
    const update = () => setVoices(window.speechSynthesis.getVoices());
    window.speechSynthesis.addEventListener("voiceschanged", update);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", update);
  }, []);
  return voices;
}

export function AudioPlayer({ text, language = "English", onFinished }: { text: string; language?: string; onFinished?: () => void }) {
  const sentences = useRef(splitSentences(text)).current;
  const [status, setStatus] = useState<Status>("idle");
  const [index, setIndex] = useState(0);
  const [rate, setRate] = useState(1);
  const runId = useRef(0); // bumps on every start/stop so callbacks from an old run are ignored
  const finishedOnce = useRef(false);
  const voices = useVoices();
  const voice = findVoice(voices, language);
  // Only warn once the voice list has loaded, so the message doesn't flash on every page load
  const noVoice = voices.length > 0 && !voice;

  const stopSpeech = () => {
    runId.current++;
    if (speechSupported) window.speechSynthesis.cancel();
  };

  const speakFrom = useCallback(
    (start: number, speed: number) => {
      stopSpeech();
      const myRun = runId.current;

      const speakOne = (i: number) => {
        if (myRun !== runId.current) return; // paused, stopped or restarted meanwhile
        if (i >= sentences.length) {
          setStatus("done");
          setIndex(sentences.length);
          if (!finishedOnce.current) {
            finishedOnce.current = true;
            onFinished?.();
          }
          return;
        }
        setIndex(i);
        const u = new SpeechSynthesisUtterance(sentences[i]);
        u.rate = speed;
        u.lang = speechLang(language);
        if (voice) u.voice = voice;
        u.onend = () => speakOne(i + 1);
        u.onerror = (e) => {
          // "interrupted"/"canceled" happen when we pause or restart on purpose
          if (e.error !== "interrupted" && e.error !== "canceled" && myRun === runId.current) setStatus("paused");
        };
        window.speechSynthesis.speak(u);
      };

      setStatus("playing");
      speakOne(start);
    },
    [sentences, onFinished, language, voice],
  );

  // Stop speaking if the student leaves the page
  useEffect(() => () => stopSpeech(), []);

  if (!speechSupported) {
    return (
      <div className="space-y-3">
        <p className="flex items-center gap-2 rounded-2xl bg-amber-50 p-3 font-semibold text-amber-900">
          <VolumeX size={18} aria-hidden /> This browser can't read text aloud. Here's the full text instead.
        </p>
        <p lang={langCode(language)} className="leading-relaxed text-slate-800">{text}</p>
      </div>
    );
  }

  const play = () => speakFrom(status === "done" ? 0 : Math.min(index, sentences.length - 1), rate);
  const pause = () => {
    stopSpeech();
    setStatus("paused");
  };
  const replay = () => speakFrom(0, rate);
  const changeSpeed = (s: number) => {
    setRate(s);
    if (status === "playing") speakFrom(index, s); // restart the current sentence at the new speed
  };

  // "0 / 21" before starting, "3 / 21" while reading the third sentence
  const shownIndex = status === "idle" ? 0 : Math.min(index + (status === "done" ? 0 : 1), sentences.length);

  return (
    <div className="space-y-4">
      {noVoice && (
        <p className="flex gap-2 rounded-2xl bg-amber-50 p-3 font-semibold text-amber-900">
          <Info size={18} className="mt-0.5 shrink-0" aria-hidden />
          This device has no {language} voice installed, so it may read aloud badly or not at all. The full transcript is below.
          On Android, Google's speech service usually includes {language}.
        </p>
      )}
      <div className="rounded-2xl bg-violet-50 p-4">
        <div className="flex flex-wrap items-center gap-3">
          {status === "playing" ? (
            <Button variant="sky" icon={<Pause size={18} aria-hidden />} onClick={pause}>Pause</Button>
          ) : (
            <Button variant="sky" icon={<Play size={18} aria-hidden />} onClick={play}>
              {status === "paused" ? "Resume" : status === "done" ? "Play again" : "Play"}
            </Button>
          )}
          <Button variant="secondary" size="sm" icon={<RotateCcw size={16} aria-hidden />} onClick={replay} disabled={status === "idle"}>
            Replay
          </Button>
          <label className="ml-auto flex items-center gap-2 text-sm font-bold text-violet-900">
            Speed
            <select value={rate} onChange={(e) => changeSpeed(Number(e.target.value))} className="rounded-xl border-2 border-violet-200 bg-white px-2 py-1">
              {SPEEDS.map((s) => <option key={s} value={s}>{s}×</option>)}
            </select>
          </label>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <ProgressBar value={status === "done" ? sentences.length : index} max={sentences.length} label="Audio progress" tone="bg-violet-500" />
          <span className="shrink-0 text-sm font-bold text-violet-900">
            {status === "done" ? "Finished" : `${shownIndex} / ${sentences.length}`}
          </span>
        </div>
      </div>

      {/* Transcript = the text alternative. The sentence being read is highlighted. */}
      <div>
        <h3 className="mb-2 text-sm font-black uppercase tracking-wide text-slate-600">Transcript</h3>
        <p lang={langCode(language)} className="leading-relaxed text-slate-800">
          {sentences.map((s, i) => (
            <span
              key={i}
              aria-current={status === "playing" && i === index ? "true" : undefined}
              className={status === "playing" && i === index ? "rounded bg-amber-200 px-0.5" : ""}
            >
              {s}{" "}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
