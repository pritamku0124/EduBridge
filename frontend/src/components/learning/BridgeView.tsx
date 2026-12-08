// The Bridge: the learner's ORIGINAL English paragraphs beside a SIMPLE version in their language.
// Difficult English words are highlighted buttons: tap (or Tab + Enter) to see the meaning.
//
// Why this design: the learner still reads and learns the English text they'll be examined on,
// but never gets stuck on it. Hover tooltips were avoided on purpose: they don't work on phones
// or with a keyboard. Real <button>s with aria-expanded work for touch, mouse, keyboard and
// screen readers, and the meaning appears in an aria-live region so it's read out automatically.
import { useId, useState, type ReactNode } from "react";
import { Volume2, X } from "lucide-react";
import type { BridgeData, BridgeParagraph } from "../../types/learning";
import { speak, speechSupported } from "../../utils/browser";
import { langCode } from "../../utils/language";
import { fleschLabel, readingStats } from "../../utils/readingStats";

interface Range { start: number; end: number; term: number }

/** Finds the first occurrence of each term (longest first, no overlaps), in reading order. */
export function findTermRanges(text: string, terms: string[]): Range[] {
  const lower = text.toLowerCase();
  const taken: Range[] = [];
  const order = terms.map((t, i) => ({ t: t.toLowerCase(), i })).sort((a, b) => b.t.length - a.t.length);
  for (const { t, i } of order) {
    if (!t) continue;
    let from = 0;
    while (from <= lower.length) {
      const start = lower.indexOf(t, from);
      if (start < 0) break;
      const end = start + t.length;
      if (!taken.some((r) => start < r.end && end > r.start)) {
        taken.push({ start, end, term: i });
        break;
      }
      from = start + 1;
    }
  }
  return taken.sort((a, b) => a.start - b.start);
}

function ListenButton({ text, language, label }: { text: string; language: string; label: string }) {
  const [noVoice, setNoVoice] = useState(false);
  if (!speechSupported || !text) return null;
  return (
    <span className="mt-2 inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => setNoVoice(!speak(text, 0.9, language))}
        className="inline-flex items-center gap-1 rounded-xl bg-white/70 px-2 py-1 text-sm font-bold text-slate-700 ring-1 ring-slate-200 hover:bg-white"
      >
        <Volume2 size={16} aria-hidden /> {label}
      </button>
      {noVoice && <span role="status" className="text-sm font-semibold text-amber-900">This device has no {language} voice.</span>}
    </span>
  );
}

function BridgeRow({ p, n, total, language, showOriginal }: { p: BridgeParagraph; n: number; total: number; language: string; showOriginal: boolean }) {
  const [open, setOpen] = useState<number | null>(null);
  const id = useId();
  const ranges = findTermRanges(p.original, p.terms.map((t) => t.term));

  // Split the original into plain text and term buttons
  const parts: ReactNode[] = [];
  let pos = 0;
  ranges.forEach((r, k) => {
    if (r.start > pos) parts.push(p.original.slice(pos, r.start));
    const isOpen = open === r.term;
    parts.push(
      <button
        key={k}
        type="button"
        aria-expanded={isOpen}
        onClick={() => setOpen(isOpen ? null : r.term)}
        className={`rounded px-0.5 font-bold underline decoration-indigo-400 decoration-dotted decoration-2 underline-offset-4 hover:bg-indigo-50 ${isOpen ? "bg-indigo-100 text-indigo-950" : "text-indigo-800"}`}
      >
        {p.original.slice(r.start, r.end)}
        <span className="sr-only"> (show meaning)</span>
      </button>,
    );
    pos = r.end;
  });
  if (pos < p.original.length) parts.push(p.original.slice(pos));

  const openTerm = open === null ? null : p.terms[open];

  return (
    <li className={`grid gap-3 rounded-2xl border-2 border-slate-100 p-3 sm:p-4 ${showOriginal ? "md:grid-cols-2" : ""}`}>
      {showOriginal && (
        <div lang="en">
          <p className="text-xs font-black uppercase tracking-wide text-slate-600">
            English · paragraph {n} of {total}
          </p>
          <p className="mt-1 leading-relaxed text-slate-800">{parts}</p>
          {/* Always rendered, so screen readers announce the meaning when it appears */}
          <div id={`${id}-meaning`} aria-live="polite">
            {openTerm && (
              <div className="mt-2 flex items-start gap-2 rounded-xl bg-indigo-50 p-3 animate-pop">
                <p className="flex-1">
                  <strong className="text-indigo-900">{openTerm.term}</strong>
                  {": "}
                  <span lang={langCode(language)}>{openTerm.meaning}</span>
                </p>
                <button type="button" onClick={() => setOpen(null)} className="rounded-lg p-1 text-indigo-900 hover:bg-indigo-100" aria-label={`Close the meaning of ${openTerm.term}`}>
                  <X size={16} aria-hidden />
                </button>
              </div>
            )}
          </div>
          <ListenButton text={p.original} language="English" label="Listen in English" />
        </div>
      )}

      <div lang={langCode(language)} className="rounded-xl bg-teal-50 p-3">
        <p lang="en" className="text-xs font-black uppercase tracking-wide text-teal-900">
          Simple · {language}{showOriginal ? "" : ` · paragraph ${n} of ${total}`}
        </p>
        {p.plain
          ? <p className="mt-1 text-[1.05rem] leading-relaxed text-teal-950">{p.plain}</p>
          : <p lang="en" className="mt-1 italic text-slate-600">No simple version for this paragraph yet. Use "Try again" to fill it in.</p>}
        <ListenButton text={p.plain} language={language} label={language === "English" ? "Listen" : `Listen in ${language}`} />
      </div>
    </li>
  );
}

/** Before/after reading load: the original vs the simple version, side by side. */
function ReadingLoad({ data, language }: { data: BridgeData; language: string }) {
  const original = readingStats(data.paragraphs.map((p) => p.original).join("\n"), "English");
  const simple = readingStats(data.paragraphs.map((p) => p.plain).filter(Boolean).join("\n"), language);
  const cell = "px-3 py-2 text-right tabular-nums";
  return (
    <details className="rounded-2xl border-2 border-indigo-100 bg-indigo-50/50 p-3" open>
      <summary className="cursor-pointer font-black text-indigo-950">Reading load: original vs simple</summary>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[22rem] text-sm">
          <thead>
            <tr className="text-left text-slate-700">
              <th scope="col" className="px-3 py-2 font-bold">Measure</th>
              <th scope="col" className="px-3 py-2 text-right font-bold">Original (English)</th>
              <th scope="col" className="px-3 py-2 text-right font-bold">Simple ({language})</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-indigo-100">
            <tr>
              <th scope="row" className="px-3 py-2 text-left font-semibold">Average sentence</th>
              <td className={cell}>{original.avgSentenceWords} words</td>
              <td className={`${cell} font-black text-teal-800`}>{simple.avgSentenceWords} words</td>
            </tr>
            <tr>
              <th scope="row" className="px-3 py-2 text-left font-semibold">Sentences over 25 words</th>
              <td className={cell}>{original.longSentences}</td>
              <td className={`${cell} font-black text-teal-800`}>{simple.longSentences}</td>
            </tr>
            <tr>
              <th scope="row" className="px-3 py-2 text-left font-semibold">Flesch Reading Ease (English only, higher is easier)</th>
              <td className={cell}>{original.flesch} · {fleschLabel(original.flesch ?? 0)}</td>
              <td className={`${cell} font-black text-teal-800`}>{simple.flesch === null ? "n/a" : `${simple.flesch} · ${fleschLabel(simple.flesch)}`}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-slate-600">
        Rough guides, worked out from the text itself.{language === "English" ? "" : ` Word counts aren't exactly comparable between English and ${language}.`}
      </p>
    </details>
  );
}

export function BridgeView({ data, language }: { data: BridgeData; language: string }) {
  const [showOriginal, setShowOriginal] = useState(true);
  const termCount = data.paragraphs.reduce((n, p) => n + p.terms.length, 0);

  return (
    <div className="space-y-4">
      <div lang="en"><ReadingLoad data={data} language={language} /></div>
      <div lang="en" className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-slate-700">
          {showOriginal && termCount > 0
            ? <>Tap an <span className="font-bold text-indigo-800 underline decoration-indigo-400 decoration-dotted decoration-2 underline-offset-4">underlined word</span> to see what it means.</>
            : "Read the simple version, then check it against the original."}
        </p>
        <label className="flex cursor-pointer items-center gap-2 font-bold">
          <input type="checkbox" checked={showOriginal} onChange={(e) => setShowOriginal(e.target.checked)} className="h-5 w-5 accent-indigo-600" />
          Show the English original
        </label>
      </div>

      <ol className="space-y-3" aria-label="Paragraphs">
        {data.paragraphs.map((p, i) => (
          <BridgeRow key={i} p={p} n={i + 1} total={data.paragraphs.length} language={language} showOriginal={showOriginal} />
        ))}
      </ol>

      {data.note && <p lang="en" className="rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-900">{data.note}</p>}
    </div>
  );
}
