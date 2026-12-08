// One card in the Learning Studio: header, content and toolbar (copy / download / complete).
// Failed sections show a Retry button; unavailable sections explain why.
// The Quiz section completes itself when the quiz is finished; Audio completes when listened to the end.
import { useState } from "react";
import { AlertTriangle, CheckCircle2, Copy, Download, Info, RotateCcw } from "lucide-react";
import type { OutputType } from "../../types";
import type { SectionResult } from "../../types/learning";
import { OUTPUT_BY_ID } from "../../utils/outputs";
import { copyText, downloadText, slugify } from "../../utils/browser";
import { Button } from "../common/Button";
import { Card } from "../common/Card";
import { SectionContent, sectionToText } from "./SectionViews";

interface Props {
  type: OutputType;
  result: SectionResult | undefined;
  materialTitle: string;
  completed: boolean;
  onComplete: () => Promise<void>;
  onRetry: () => Promise<void>;
  onQuizComplete?: (answers: number[]) => void;
  quizResultNote?: string;
  onAudioFinished?: () => void;
  /** Language of the explaining sections (everything except Translation). */
  language: string;
}

export function StudioSection({ type, result, materialTitle, completed, onComplete, onRetry, onQuizComplete, quizResultNote, onAudioFinished, language }: Props) {
  const o = OUTPUT_BY_ID[type];
  const [busy, setBusy] = useState<"complete" | "retry" | null>(null);
  const [flash, setFlash] = useState("");

  async function run(kind: "complete" | "retry", fn: () => Promise<void>) {
    setBusy(kind);
    try { await fn(); } finally { setBusy(null); }
  }

  async function handleCopy() {
    if (result?.status !== "ready") return;
    const ok = await copyText(sectionToText(type, result.data));
    setFlash(ok ? "Copied!" : "Couldn't copy on this device.");
    setTimeout(() => setFlash(""), 2000);
  }

  function handleDownload() {
    if (result?.status !== "ready") return;
    downloadText(`${slugify(materialTitle)}-${type}.txt`, `${o.title}: ${materialTitle}\n\n${sectionToText(type, result.data)}\n`);
  }

  return (
    <Card id={`sec-${type}`} className="scroll-mt-24">
      <section aria-labelledby={`sec-${type}-title`}>
        <div className="flex flex-wrap items-center gap-3">
          <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${o.tone}`} aria-hidden><o.icon size={22} /></span>
          <h2 id={`sec-${type}-title`} className="flex-1 text-xl font-black">{o.title}</h2>
          {completed && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-3 py-1 text-sm font-extrabold text-brand-800">
              <CheckCircle2 size={16} aria-hidden /> Completed
            </span>
          )}
        </div>

        <div className="mt-4">
          {!result && <p className="text-slate-600">This section is missing. Try generating again.</p>}

          {result?.status === "error" && (
            <div role="alert" className="flex flex-col gap-3 rounded-2xl border-2 border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
              <AlertTriangle className="shrink-0 text-red-700" aria-hidden />
              <p className="flex-1 font-semibold text-red-900">{result.message}</p>
              <Button variant="secondary" size="sm" loading={busy === "retry"} icon={<RotateCcw size={16} aria-hidden />} onClick={() => run("retry", onRetry)}>
                Try again
              </Button>
            </div>
          )}

          {result?.status === "unavailable" && (
            <div className="flex gap-3 rounded-2xl border-2 border-dashed border-slate-200 p-4 text-slate-700">
              <Info className="shrink-0 text-sky-700" aria-hidden />
              <p>{result.message}</p>
            </div>
          )}

          {result?.status === "ready" && (
            <SectionContent type={type} data={result.data} language={language}onQuizComplete={onQuizComplete} quizResultNote={quizResultNote} onAudioFinished={onAudioFinished} />
          )}
        </div>

        {result?.status === "ready" && (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t-2 border-slate-100 pt-4">
            <Button variant="secondary" size="sm" icon={<Copy size={16} aria-hidden />} onClick={handleCopy}>Copy</Button>
            <Button variant="secondary" size="sm" icon={<Download size={16} aria-hidden />} onClick={handleDownload}>Download</Button>
            <span role="status" className="text-sm font-bold text-brand-700">{flash}</span>
            <div className="flex-1" />
            {!completed && type === "quiz" && <span className="text-sm font-bold text-slate-600">Finish the quiz to complete this section</span>}
            {!completed && type !== "quiz" && (
              <Button size="sm" loading={busy === "complete"} icon={<CheckCircle2 size={16} aria-hidden />} onClick={() => run("complete", onComplete)}>
                Mark as completed
              </Button>
            )}
          </div>
        )}
      </section>
    </Card>
  );
}
