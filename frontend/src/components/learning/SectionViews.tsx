// How each generated format is displayed, plus a plain-text version for Copy / Download.
import { Lightbulb, Sparkles, Volume2 } from "lucide-react";
import type { OutputType } from "../../types";
import type {
  AudioData, BridgeData, ExamplesData, NotesData, OutputDataMap, QuizData, SimpleData, TranslationData, VocabularyData,
} from "../../types/learning";
import { speak, speechSupported } from "../../utils/browser";
import { langCode } from "../../utils/language";
import { QuizPlayer } from "./QuizPlayer";
import { AudioPlayer } from "./AudioPlayer";
import { BridgeView } from "./BridgeView";

function SimpleView({ data }: { data: SimpleData }) {
  return (
    <div className="space-y-5 text-[1.05rem] leading-relaxed">
      <p className="rounded-2xl bg-amber-50 p-4 font-semibold text-amber-950">{data.overview}</p>
      <ol className="space-y-4">
        {data.steps.map((s, i) => (
          <li key={i} className="flex gap-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-600 font-black text-white" aria-hidden>{i + 1}</span>
            <div>
              <h3 className="font-extrabold">{s.heading}</h3>
              <p className="mt-1 text-slate-700">{s.explanation}</p>
            </div>
          </li>
        ))}
      </ol>
      {data.keyTerms.length > 0 && (
        <div>
          <h3 className="font-black">Key terms</h3>
          <dl className="mt-2 grid gap-2 sm:grid-cols-2">
            {data.keyTerms.map((t) => (
              <div key={t.term} className="rounded-2xl border-2 border-slate-100 p-3">
                <dt className="font-extrabold text-brand-700">{t.term}</dt>
                <dd className="text-slate-700">{t.meaning}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      <p className="flex gap-2 rounded-2xl bg-mint p-4"><Lightbulb className="shrink-0 text-brand-700" aria-hidden /><span><strong>In short:</strong> {data.summary}</span></p>
    </div>
  );
}

function NotesView({ data }: { data: NotesData }) {
  return (
    <div className="space-y-5">
      {data.sections.map((s, i) => (
        <div key={i}>
          <h3 className="border-l-4 border-sky-500 pl-3 text-lg font-black">{s.heading}</h3>
          <ul className="mt-2 list-disc space-y-1 pl-8 text-slate-800 marker:text-sky-600">
            {s.points.map((p, j) => <li key={j}>{p}</li>)}
          </ul>
        </div>
      ))}
      {data.definitions.length > 0 && (
        <div className="rounded-2xl bg-sky-50 p-4">
          <h3 className="font-black text-sky-900">Definitions</h3>
          <dl className="mt-2 space-y-2">
            {data.definitions.map((d) => (
              <div key={d.term}><dt className="inline font-extrabold">{d.term}: </dt><dd className="inline text-slate-800">{d.definition}</dd></div>
            ))}
          </dl>
        </div>
      )}
      {data.keyTakeaways.length > 0 && (
        <div className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-4">
          <h3 className="font-black text-amber-900">Remember for the exam</h3>
          <ul className="mt-2 list-disc space-y-1 pl-6 text-amber-950">{data.keyTakeaways.map((k, i) => <li key={i}>{k}</li>)}</ul>
        </div>
      )}
    </div>
  );
}

function AudioView({ data, language, onFinished }: { data: AudioData; language: string; onFinished?: () => void }) {
  return <AudioPlayer text={data.script} language={language} onFinished={onFinished} />;
}

function ExamplesView({ data }: { data: ExamplesData }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {data.examples.map((e, i) => (
        <article key={i} className="rounded-2xl border-2 border-slate-100 p-4">
          <p className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold ${e.origin === "extra" ? "bg-violet-100 text-violet-800" : "bg-brand-100 text-brand-800"}`}>
            {e.origin === "extra" ? <><Sparkles size={12} aria-hidden /> Extra example (not from your material)</> : "From your material"}
          </p>
          <h3 className="mt-2 text-lg font-black">{e.title}</h3>
          <p className="text-sm font-bold text-orange-700">Concept: {e.concept}</p>
          <p className="mt-2 text-slate-800">{e.situation}</p>
          {e.steps.length > 0 && (
            <ol className="mt-3 list-decimal space-y-1 pl-6 text-slate-700">{e.steps.map((s, j) => <li key={j}>{s}</li>)}</ol>
          )}
        </article>
      ))}
    </div>
  );
}

function VocabularyView({ data }: { data: VocabularyData }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {data.words.map((w) => (
        <article key={w.word} className="rounded-2xl border-2 border-slate-100 p-4">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              {/* The word itself is always English: it's the term the student must learn */}
              <h3 lang="en" className="text-xl font-black text-rose-700">{w.word}</h3>
              <p className="text-sm text-slate-600">
                {w.partOfSpeech}
                {w.pronunciation && <>{w.partOfSpeech && " · "}<span lang="en">/{w.pronunciation}/</span></>}
              </p>
            </div>
            {speechSupported && (
              <button type="button" onClick={() => speak(w.word)} className="rounded-xl bg-rose-50 p-2 text-rose-700 hover:bg-rose-100" aria-label={`Hear how to say ${w.word}`}>
                <Volume2 size={20} />
              </button>
            )}
          </div>
          <p className="mt-2 font-bold">{w.simpleMeaning}</p>
          {w.explanation && <p className="mt-1 text-slate-700">{w.explanation}</p>}
          {w.exampleSentence && <p lang="en" className="mt-2 rounded-xl bg-slate-50 p-2 text-sm italic text-slate-700">“{w.exampleSentence}”</p>}
        </article>
      ))}
    </div>
  );
}

function TranslationView({ data }: { data: TranslationData }) {
  return (
    <div lang={langCode(data.language)} className="space-y-3">
      <h3 className="text-xl font-black">{data.title}</h3>
      {data.paragraphs.map((p, i) => <p key={i} className="text-lg leading-relaxed text-slate-800">{p}</p>)}
      {data.note && <p lang="en" className="rounded-xl bg-teal-50 p-3 text-sm font-semibold text-teal-900">Note: {data.note}</p>}
    </div>
  );
}

interface SectionContentProps {
  type: OutputType;
  data: unknown;
  /** The language the explaining sections were written in (see explainLanguage). */
  language: string;
  onQuizComplete?: (answers: number[]) => void;
  quizResultNote?: string;
  onAudioFinished?: () => void;
}

export function SectionContent({ type, data, language, onQuizComplete, quizResultNote, onAudioFinished }: SectionContentProps) {
  // Translation carries its own language; everything else is in the explaining language.
  if (type === "translation") return <TranslationView data={data as TranslationData} />;
  return <div lang={langCode(language)}>{explainingView(type, data, language, onQuizComplete, quizResultNote, onAudioFinished)}</div>;
}

function explainingView(
  type: Exclude<OutputType, "translation">,
  data: unknown,
  language: string,
  onQuizComplete?: (answers: number[]) => void,
  quizResultNote?: string,
  onAudioFinished?: () => void,
) {
  switch (type) {
    case "bridge": return <BridgeView data={data as BridgeData} language={language} />;
    case "simple": return <SimpleView data={data as SimpleData} />;
    case "notes": return <NotesView data={data as NotesData} />;
    case "audio": return <AudioView data={data as AudioData} language={language} onFinished={onAudioFinished} />;
    case "examples": return <ExamplesView data={data as ExamplesData} />;
    case "quiz": return <QuizPlayer questions={(data as QuizData).questions} onComplete={(answers) => onQuizComplete?.(answers)} resultNote={quizResultNote} />;
    case "vocabulary": return <VocabularyView data={data as VocabularyData} />;
  }
}

/** Plain-text version of a section, for Copy and Download. */
export function sectionToText<K extends OutputType>(type: K, raw: unknown): string {
  const d = raw as OutputDataMap[K];
  switch (type) {
    case "bridge": {
      const b = d as BridgeData;
      return b.paragraphs.map((p, i) => [
        `PARAGRAPH ${i + 1}`,
        `Original: ${p.original}`,
        `Simple: ${p.plain}`,
        ...p.terms.map((t) => `- ${t.term}: ${t.meaning}`),
      ].join("\n")).join("\n\n") + (b.note ? `\n\nNote: ${b.note}` : "");
    }
    case "simple": {
      const s = d as SimpleData;
      return [s.title, "", s.overview, "", ...s.steps.flatMap((x, i) => [`${i + 1}. ${x.heading}`, x.explanation, ""]), "Key terms:", ...s.keyTerms.map((t) => `- ${t.term}: ${t.meaning}`), "", `In short: ${s.summary}`].join("\n");
    }
    case "notes": {
      const n = d as NotesData;
      return [n.title, "", ...n.sections.flatMap((s) => [s.heading.toUpperCase(), ...s.points.map((p) => `- ${p}`), ""]), "DEFINITIONS", ...n.definitions.map((x) => `- ${x.term}: ${x.definition}`), "", "REMEMBER", ...n.keyTakeaways.map((k) => `- ${k}`)].join("\n");
    }
    case "audio": return (d as AudioData).script;
    case "examples":
      return (d as ExamplesData).examples.map((e) => [`${e.title} (${e.concept}) [${e.origin === "extra" ? "Extra example" : "From your material"}]`, e.situation, ...e.steps.map((s, i) => `${i + 1}. ${s}`)].join("\n")).join("\n\n");
    case "quiz":
      return (d as QuizData).questions.map((q, i) => [`${i + 1}. ${q.question}`, ...q.options.map((o, j) => `   ${"ABCD"[j]}) ${o}`), `   Answer: ${"ABCD"[q.correctIndex]}. ${q.explanation}`].join("\n")).join("\n\n");
    case "vocabulary":
      return (d as VocabularyData).words.map((w) => [`${w.word}${w.partOfSpeech ? ` (${w.partOfSpeech})` : ""}${w.pronunciation ? ` /${w.pronunciation}/` : ""}`, `Meaning: ${w.simpleMeaning}`, w.explanation, w.exampleSentence && `Example: ${w.exampleSentence}`].filter(Boolean).join("\n")).join("\n\n");
    case "translation": {
      const t = d as TranslationData;
      return [t.title, "", ...t.paragraphs.flatMap((p) => [p, ""]), t.note && `Note: ${t.note}`].filter((x) => x !== undefined).join("\n");
    }
  }
  return "";
}
