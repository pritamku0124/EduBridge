// Step 3 — the Learning Studio for one saved session (/studio/:sessionId).
// Shows ONLY the sections the student selected, in a fixed order.
import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { CheckCircle2, FlaskConical, Library } from "lucide-react";
import { Card } from "../components/common/Card";
import { Button, ButtonLink } from "../components/common/Button";
import { Alert, EmptyState, PageHeader, ProgressBar, Spinner } from "../components/common/ui";
import { StudioSection } from "../components/learning/StudioSection";
import { learningService } from "../services/learningService";
import { quizService } from "../services/quizService";
import { progressService } from "../services/progressService";
import { useRewards } from "../context/RewardContext";
import { errorMessage } from "../services/api";
import type { OutputType } from "../types";
import type { LearningSession, OutputDataMap, Reward } from "../types/learning";
import { ComprehensionCheck, type CheckPhase } from "../components/learning/ComprehensionCheck";
import { OUTPUT_BY_ID } from "../utils/outputs";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

export default function LearningStudioPage() {
  const { sessionId = "" } = useParams();
  const [session, setSession] = useState<LearningSession | null>(null);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  useDocumentTitle(session ? `${session.title} · Studio` : "Learning Studio");

  useEffect(() => {
    let cancelled = false; // ignore a late response if the student already left
    setSession(null);
    setLoadError("");
    learningService
      .get(sessionId)
      .then(({ session }) => { if (!cancelled) setSession(session); })
      .catch((err) => { if (!cancelled) setLoadError(errorMessage(err)); });
    return () => { cancelled = true; };
  }, [sessionId]);

  const { celebrate } = useRewards();
  const [quizNote, setQuizNote] = useState<string>();

  // Runs an action that returns the updated session (and maybe a reward), then shows the reward.
  const act = useCallback(async (fn: () => Promise<{ session: LearningSession; reward?: Reward }>) => {
    setActionError("");
    try {
      const res = await fn();
      setSession(res.session);
      celebrate(res.reward);
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }, [celebrate]);

  // Quiz finished: the server grades the answers, completes the Quiz section and decides the XP.
  const submitQuiz = useCallback(async (answers: number[]) => {
    setActionError("");
    setQuizNote("Saving your score…");
    try {
      const res = await quizService.submit(sessionId, answers);
      setQuizNote(res.result.firstAttempt ? `Score saved · +${res.reward.xpGained} XP` : "Practice attempt saved. XP is only given for your first try.");
      celebrate(res.reward);
      setSession((await learningService.get(sessionId)).session);
    } catch (err) {
      setQuizNote(undefined);
      setActionError(errorMessage(err));
    }
  }, [sessionId, celebrate]);

  // Audio listened to the end: completes the Audio section and earns XP (once).
  const audioFinished = useCallback(() => {
    void act(() => progressService.audioListened(sessionId));
  }, [act, sessionId]);

  // Fairness of the before/after check (see ComprehensionCheck): which step the learner is on,
  // and whether they chose to skip the check for this pack (remembered on this device).
  const [checkPhase, setCheckPhase] = useState<CheckPhase>("loading");
  const skipKey = `lb_check_skipped_${sessionId}`;
  const [skippedCheck, setSkippedCheck] = useState(() => {
    try { return localStorage.getItem(skipKey) === "1"; } catch { return false; }
  });
  function skipCheck() {
    try { localStorage.setItem(skipKey, "1"); } catch { /* private mode: skip for this visit only */ }
    setSkippedCheck(true);
  }

  if (loadError) {
    return <EmptyState title="We couldn't open this session" text={loadError} action={<ButtonLink to="/library">Go to my Library</ButtonLink>} />;
  }
  if (!session) return <Spinner label="Opening your learning pack" />;

  const ready = session.selectedOutputs.filter((o) => session.content.sections[o]?.status === "ready");
  const doneCount = ready.filter((o) => session.completedSections.includes(o)).length;
  // Sessions saved before explainLanguage existed were always explained in English
  const explainLanguage = session.content.explainLanguage ?? "English";
  // The before/after check needs the Bridge (original text to read) and the Quiz (its questions)
  const readyData = <K extends OutputType>(k: K) => {
    const r = session.content.sections[k];
    return r?.status === "ready" ? (r.data as OutputDataMap[K]) : null;
  };
  const bridge = readyData("bridge");
  const quiz = readyData("quiz");
  const hasCheck = !!(bridge && quiz) && !skippedCheck;
  const phase: CheckPhase = hasCheck ? checkPhase : "none";
  const packLocked = phase === "loading" || phase === "before"; // reading the pack first would inflate "before"
  const quizLocked = phase === "after"; // the quiz would reveal the check's answers

  return (
    <>
      <PageHeader
        title={session.title}
        subtitle={<>Your personal learning pack · <span className="inline-flex items-center gap-1 font-bold text-brand-700"><CheckCircle2 size={16} aria-hidden /> Saved to your Library</span></>}
        actions={<ButtonLink to="/library" variant="secondary" size="sm" icon={<Library size={16} aria-hidden />}>Library</ButtonLink>}
      />

      {session.isDemo && (
        <div className="mb-6 flex gap-3 rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 text-amber-950" role="note">
          <FlaskConical className="shrink-0" aria-hidden />
          <p>
            <strong>Demo mode:</strong> this content was not generated live for you.{" "}
            {explainLanguage === "English"
              ? "The Microcontrollers sample uses a hand-written demo pack, and other material only gets sections that can be built directly from its text."
              : `The Microcontrollers sample uses a prepared ${explainLanguage} pack: it was generated by AI in advance, then checked and corrected by hand.`}{" "}
            Add an AI key (see README) for real generation.
          </p>
        </div>
      )}

      {explainLanguage !== "English" && (
        <p className="mb-6 rounded-2xl border-2 border-teal-200 bg-teal-50 p-4 font-semibold text-teal-950">
          Explained in <strong>{explainLanguage}</strong>. English technical terms are kept in brackets, so you still learn the words used in class and exams.
        </p>
      )}

      {hasCheck && (
        <ComprehensionCheck
          sessionId={session.id}
          questions={quiz.questions}
          originals={bridge.paragraphs.map((p) => p.original)}
          language={explainLanguage}
          onPhaseChange={setCheckPhase}
        />
      )}
      {phase === "before" && (
        <Card className="mb-6 bg-slate-50">
          <p className="font-bold">Your learning pack is ready. It opens after step 1.</p>
          <p className="mt-1 text-slate-700">
            Answering first, from the English alone, shows where you started. Then the Bridge can show how much it helped.
          </p>
          <Button variant="secondary" size="sm" className="mt-3" onClick={skipCheck}>Skip the check and open the pack</Button>
        </Card>
      )}
      {bridge && !session.selectedOutputs.includes("quiz") && (
        <p className="mb-6 rounded-2xl bg-slate-50 p-3 text-slate-700">
          Want to see how much the Bridge helps you? Next time, choose <strong>Quiz</strong> too, and you'll get a quick check before and after studying.
        </p>
      )}

      {!packLocked && (<>
      <Card className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-bold">{doneCount} of {ready.length} sections completed</p>
          {session.completionStatus === "completed" && <p className="font-black text-brand-700">All done. Great work! 🎉</p>}
        </div>
        <div className="mt-2"><ProgressBar value={doneCount} max={Math.max(ready.length, 1)} label="Sections completed" /></div>
        <nav aria-label="Jump to section" className="mt-4">
          <ul className="flex flex-wrap gap-2">
            {session.selectedOutputs.map((id) => {
              const o = OUTPUT_BY_ID[id];
              return (
                <li key={id}>
                  <a href={`#sec-${id}`} className="inline-flex items-center gap-2 rounded-full border-2 border-slate-200 bg-white py-1 pl-1 pr-3 font-extrabold hover:bg-slate-50">
                    <span className={`grid h-7 w-7 place-items-center rounded-full ${o.tone}`} aria-hidden><o.icon size={16} /></span>
                    {o.title}
                    {id === "translation" && <span className="text-slate-600">· {session.content.language}</span>}
                    {session.completedSections.includes(id) && <CheckCircle2 size={16} className="text-brand-600" aria-label="completed" />}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </Card>

      {actionError && <div className="mb-4"><Alert>{actionError}</Alert></div>}

      <div className="space-y-6">
        {session.selectedOutputs.map((id: OutputType) => id === "quiz" && quizLocked ? (
          <Card key={id} id="sec-quiz">
            <h2 className="text-xl font-black">Quiz</h2>
            <p className="mt-1 text-slate-700">
              The quiz opens after step 3 of the check, because it uses the same questions. Study the other sections first.
            </p>
          </Card>
        ) : (
          <StudioSection
            key={id}
            type={id}
            result={session.content.sections[id]}
            materialTitle={session.title}
            completed={session.completedSections.includes(id)}
            onComplete={() => act(() => learningService.complete(session.id, id))}
            onRetry={() => act(() => learningService.retry(session.id, id))}
            onQuizComplete={submitQuiz}
            quizResultNote={quizNote}
            onAudioFinished={audioFinished}
            language={explainLanguage}
          />
        ))}
      </div>
      </>)}
    </>
  );
}
