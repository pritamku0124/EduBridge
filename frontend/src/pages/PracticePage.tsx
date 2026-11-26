// Practice Zone: quiz challenges built from the student's own learning packs.
// Scores are graded by the server; XP is earned on the first attempt of each quiz.
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, FlaskConical, Play, Target, Trophy } from "lucide-react";
import { Card } from "../components/common/Card";
import { Button, ButtonLink } from "../components/common/Button";
import { Alert, EmptyState, PageHeader, SampleBadge, Spinner } from "../components/common/ui";
import { QuizPlayer } from "../components/learning/QuizPlayer";
import { useRewards } from "../context/RewardContext";
import { quizService } from "../services/quizService";
import { errorMessage } from "../services/api";
import { SAMPLE_QUIZ } from "../data/demoData";
import type { QuizDetail, QuizSummary } from "../types/learning";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

type Active = { kind: "real"; quiz: QuizDetail } | { kind: "sample" } | null;

export default function PracticePage() {
  useDocumentTitle("Practice");
  const { celebrate } = useRewards();
  const [quizzes, setQuizzes] = useState<QuizSummary[] | null>(null);
  const [active, setActive] = useState<Active>(null);
  const [note, setNote] = useState<string>();
  const [error, setError] = useState("");

  const load = useCallback(() => {
    quizService.list().then((r) => setQuizzes(r.quizzes)).catch((err) => setError(errorMessage(err)));
  }, []);
  useEffect(load, [load]);

  async function start(q: QuizSummary) {
    setError("");
    setNote(undefined);
    try {
      setActive({ kind: "real", quiz: (await quizService.get(q.sessionId)).quiz });
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function finish(sessionId: string, answers: number[]) {
    setNote("Saving your score…");
    try {
      const res = await quizService.submit(sessionId, answers);
      setNote(res.result.firstAttempt ? `Score saved · +${res.reward.xpGained} XP` : "Practice attempt saved. XP is only given for your first try.");
      celebrate(res.reward);
      load();
    } catch (err) {
      setNote(undefined);
      setError(errorMessage(err));
    }
  }

  if (active) {
    const title = active.kind === "real" ? active.quiz.title : "Microcontrollers (sample)";
    const questions = active.kind === "real" ? active.quiz.questions : SAMPLE_QUIZ;
    return (
      <>
        <Button variant="ghost" size="sm" icon={<ArrowLeft size={16} aria-hidden />} onClick={() => setActive(null)} className="mb-4">
          All challenges
        </Button>
        <Card className="mx-auto max-w-3xl">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-100 text-brand-700" aria-hidden><Target /></span>
            <h1 className="flex-1 text-xl font-black">{title}</h1>
            {active.kind === "sample" && <SampleBadge text="Sample · no XP" />}
          </div>
          {error && <div className="mb-4"><Alert>{error}</Alert></div>}
          <QuizPlayer
            questions={questions}
            onComplete={active.kind === "real" ? (answers) => finish(active.quiz.sessionId, answers) : undefined}
            resultNote={active.kind === "real" ? note : "Sample quiz: create your own learning pack with a Quiz to earn XP."}
          />
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Practice Zone" subtitle="Test what you've understood. Mistakes are part of learning!" />
      {error && <div className="mb-4"><Alert>{error}</Alert></div>}

      {quizzes === null && !error ? (
        <Spinner label="Loading your challenges" />
      ) : quizzes && quizzes.length > 0 ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {quizzes.map((q) => (
            <li key={q.sessionId}>
              <Card className="flex h-full flex-col">
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-100 text-brand-700" aria-hidden><Target /></span>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-lg font-black">{q.title}</h2>
                    <p className="text-sm text-slate-600">{q.questionCount} questions · {new Date(q.createdAt).toLocaleDateString()}</p>
                  </div>
                  {q.isDemo && <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800"><FlaskConical size={12} aria-hidden /> Demo</span>}
                </div>
                <p className="mt-3 flex items-center gap-2 text-sm font-bold text-slate-700">
                  <Trophy size={16} className="text-amber-600" aria-hidden />
                  {q.attempts === 0 ? "Not tried yet: first try earns XP" : `Best: ${q.bestScore}/${q.questionCount} · ${q.attempts} attempt${q.attempts > 1 ? "s" : ""}`}
                </p>
                <div className="mt-4 flex-1" />
                <Button className="w-full sm:w-auto" icon={<Play size={18} aria-hidden />} onClick={() => start(q)}>
                  {q.attempts === 0 ? "Start challenge" : "Practise again"}
                </Button>
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title="No quiz challenges yet"
          text="Generate a learning pack with the Quiz format selected, and its questions appear here. Or warm up with the sample challenge."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <ButtonLink to="/upload">Create a learning pack</ButtonLink>
              <Button variant="secondary" onClick={() => setActive({ kind: "sample" })}>Try the sample</Button>
            </div>
          }
        />
      )}
    </>
  );
}
