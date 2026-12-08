// Before/after self-check: EduBridge's evidence that the Bridge helps.
//   Step 1: read the ORIGINAL English, answer 3 questions. The answers stay hidden.
//   Step 2: study the pack below.
//   Step 3: answer the SAME questions again, then see both scores and the answers.
//
// The server grades and stores each step once (see backend checkController.ts).
// Native radio buttons are used on purpose: arrow keys and screen readers work out of the box.
//
// The studio page uses `onPhaseChange` to keep the check fair: the pack stays hidden until
// step 1 is done, and the Quiz (which shares these questions) stays locked until step 3.
import { useEffect, useRef, useState } from "react";
import { ClipboardCheck, TrendingUp } from "lucide-react";
import type { QuizQuestion } from "../../types";
import { checkService, type CheckResult, type CheckState } from "../../services/checkService";
import { errorMessage } from "../../services/api";
import { langCode } from "../../utils/language";
import { Button } from "../common/Button";
import { Card } from "../common/Card";
import { Alert } from "../common/ui";

const LETTERS = ["A", "B", "C", "D"];

/** Where the learner is. "none" = no check for this pack (or it couldn't load). */
export type CheckPhase = "loading" | "before" | "after" | "done" | "none";

interface Props {
  sessionId: string;
  questions: QuizQuestion[];
  originals: string[];
  language: string;
  onPhaseChange?: (phase: CheckPhase) => void;
}

function CheckForm({ questions, language, phase, onSubmit }: { questions: QuizQuestion[]; language: string; phase: "before" | "after"; onSubmit: (answers: number[]) => Promise<void> }) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const complete = answers.every((a) => a !== null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!complete) {
      setError("Please answer every question.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await onSubmit(answers as number[]);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-4">
      {questions.map((q, i) => (
        <fieldset key={i} className="rounded-2xl border-2 border-slate-100 p-3 sm:p-4">
          <legend lang={langCode(language)} className="px-1 font-extrabold">{i + 1}. {q.question}</legend>
          <div className="mt-2 grid gap-2">
            {q.options.map((opt, j) => (
              <label key={j} className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-2 ${answers[i] === j ? "border-brand-500 bg-brand-50" : "border-slate-100 hover:bg-slate-50"}`}>
                <input
                  type="radio"
                  name={`${phase}-q${i}`}
                  checked={answers[i] === j}
                  onChange={() => setAnswers((a) => a.map((x, k) => (k === i ? j : x)))}
                  className="mt-1 h-4 w-4 accent-brand-600"
                />
                <span lang={langCode(language)}><span lang="en" className="font-black" aria-hidden>{LETTERS[j]}. </span>{opt}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      {error && <Alert>{error}</Alert>}
      <Button type="submit" loading={busy} disabled={busy}>
        {phase === "before" ? "Save my answers" : "See my before and after"}
      </Button>
    </form>
  );
}

function Score({ label, r, tone }: { label: string; r: CheckResult; tone: string }) {
  return (
    <div className={`flex-1 rounded-2xl p-4 text-center ${tone}`}>
      <p className="text-sm font-black uppercase tracking-wide">{label}</p>
      <p className="text-4xl font-black">{r.score}<span className="text-xl"> / {r.total}</span></p>
    </div>
  );
}

export function ComprehensionCheck({ sessionId, questions, originals, language, onPhaseChange }: Props) {
  const [state, setState] = useState<CheckState | null>(null);
  const [loadError, setLoadError] = useState("");
  const [retaking, setRetaking] = useState(false); // step 3 form opened
  const resultRef = useRef<HTMLHeadingElement>(null);
  const qs = questions.slice(0, state?.total ?? 3);

  useEffect(() => {
    checkService.get(sessionId).then((r) => setState(r.check)).catch((err) => setLoadError(errorMessage(err)));
  }, [sessionId]);

  const phase: CheckPhase = loadError || (state && (!state.available || qs.length === 0))
    ? "none"
    : !state ? "loading" : !state.before ? "before" : !state.after ? "after" : "done";
  useEffect(() => { onPhaseChange?.(phase); }, [phase, onPhaseChange]);

  async function submit(phase: "before" | "after", answers: number[]) {
    const r = await checkService.submit(sessionId, phase, answers);
    setState(r.check);
    setRetaking(false);
    // Move focus to the new result, so screen readers announce it
    setTimeout(() => resultRef.current?.focus(), 0);
  }

  if (loadError) return <div className="mb-6"><Alert>{loadError}</Alert></div>;
  if (!state || !state.available || qs.length === 0) return null;

  const { before, after } = state;

  return (
    <Card className="mb-6 border-indigo-200">
      <div className="flex items-center gap-2">
        <ClipboardCheck className="text-indigo-700" aria-hidden />
        <h2 ref={resultRef} tabIndex={-1} className="text-xl font-black outline-none">
          {!before ? "Step 1 of 3: check yourself first" : !after ? "Step 2 of 3: study, then check again" : "Your before and after"}
        </h2>
      </div>

      {!before && (
        <>
          <p className="mt-2 text-slate-700">
            Read the original English below, then answer {qs.length} questions. Don't worry about the score:
            it shows where you're starting from. The answers stay hidden until the end.
          </p>
          <details className="mt-3 rounded-2xl bg-slate-50 p-3" open>
            <summary className="cursor-pointer font-bold">The original English text</summary>
            <div lang="en" className="mt-2 max-h-72 space-y-2 overflow-auto pr-1 leading-relaxed text-slate-800">
              {originals.map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </details>
          <CheckForm questions={qs} language={language} phase="before" onSubmit={(a) => submit("before", a)} />
        </>
      )}

      {before && !after && (
        <>
          <p className="mt-2 text-slate-700">
            Before studying you got <strong>{before.score} of {before.total}</strong>. Now study the pack below:
            the Bridge, the explanations, the words. When you're ready, answer the same questions again.
          </p>
          {!retaking
            ? <Button className="mt-3" variant="secondary" onClick={() => setRetaking(true)}>I've studied. Check me again</Button>
            : <CheckForm questions={qs} language={language} phase="after" onSubmit={(a) => submit("after", a)} />}
        </>
      )}

      {before && after && (
        <>
          <div className="mt-3 flex items-center gap-3">
            <Score label="Before" r={before} tone="bg-slate-100 text-slate-800" />
            <TrendingUp className={after.score > before.score ? "text-brand-600" : "text-slate-400"} size={32} aria-hidden />
            <Score label="After" r={after} tone="bg-brand-50 text-brand-900" />
          </div>
          <p className="mt-3 font-bold">
            {after.score > before.score
              ? `You answered ${after.score - before.score} more question${after.score - before.score === 1 ? "" : "s"} correctly after studying.`
              : after.score === before.score
                ? "Same score as before. Try the Bridge and the vocabulary again, then the full quiz below."
                : "A lower score this time. That happens! The explanations below can help."}
          </p>
          <details className="mt-3">
            <summary className="cursor-pointer font-bold text-brand-800">Show the answers</summary>
            <ol className="mt-2 space-y-2">
              {qs.map((q, i) => (
                <li key={i} lang={langCode(language)} className="rounded-xl bg-slate-50 p-3">
                  <p className="font-bold">{i + 1}. {q.question}</p>
                  <p className="mt-1 text-brand-800"><span lang="en" className="font-black">Answer {LETTERS[q.correctIndex]}: </span>{q.options[q.correctIndex]}</p>
                  {q.explanation && <p className="mt-1 text-sm text-slate-700">{q.explanation}</p>}
                </li>
              ))}
            </ol>
          </details>
          <p className="mt-3 text-xs text-slate-600">
            Honest note: you answered the same questions twice, so some of the change can come from practice alone.
            This is a quick self-check, not a scientific test.
          </p>
        </>
      )}
    </Card>
  );
}
