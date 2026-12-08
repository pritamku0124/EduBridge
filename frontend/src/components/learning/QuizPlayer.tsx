// Plays a multiple-choice quiz: choose -> check -> feedback + explanation -> next -> final score.
// Collects every answer so the server can grade the attempt (onComplete) and award XP fairly.
import { useId, useState } from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import type { QuizQuestion } from "../../types";
import { Button } from "../common/Button";
import { Mascot } from "../common/Mascot";
import { ProgressBar } from "../common/ui";

interface Props {
  questions: QuizQuestion[];
  /** Called once when the last question is done, with the chosen option index for every question. */
  onComplete?: (answers: number[], score: number, total: number) => void;
  /** Optional line shown on the result screen (e.g. "+25 XP" or "Practice attempt"). */
  resultNote?: string;
}

const LETTERS = ["A", "B", "C", "D", "E", "F"];

export function QuizPlayer({ questions, onComplete, resultNote }: Props) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);
  const groupId = useId(); // unique radio-group names, even if two quizzes are on one page

  const q = questions[index];
  const isLast = index === questions.length - 1;
  const correct = checked && choice === q?.correctIndex;
  const score = answers.filter((a, i) => a === questions[i]?.correctIndex).length;

  function check() {
    if (choice === null) return;
    setChecked(true);
    setAnswers((prev) => [...prev, choice]);
  }

  function next() {
    if (isLast) {
      setFinished(true);
      onComplete?.(answers, score, questions.length);
      return;
    }
    setIndex((i) => i + 1);
    setChoice(null);
    setChecked(false);
  }

  function restart() {
    setIndex(0);
    setChoice(null);
    setChecked(false);
    setAnswers([]);
    setFinished(false);
  }

  if (questions.length === 0) return <p className="text-slate-600">No questions available.</p>;

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    const message =
      pct === 100 ? "Perfect score! You really understood this." : pct >= 60 ? "Great work! You're getting the hang of it." : "Good effort! Every try helps it stick. Want another go?";
    return (
      <div className="flex flex-col items-center py-4 text-center" role="status">
        <Mascot mood={pct >= 60 ? "cheer" : "happy"} size={110} />
        <p className="mt-3 text-sm font-bold uppercase tracking-wide text-slate-600">Your score</p>
        <p className="text-5xl font-black text-brand-700">{score} / {questions.length}</p>
        <p className="mt-1 font-bold">{pct}% correct</p>
        <p className="mt-3 max-w-sm text-slate-700">{message}</p>
        {resultNote && <p className="mt-2 rounded-full bg-amber-100 px-3 py-1 text-sm font-extrabold text-amber-800">{resultNote}</p>}
        <Button variant="secondary" className="mt-5" icon={<RotateCcw size={18} aria-hidden />} onClick={restart}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <ProgressBar value={index + (checked ? 1 : 0)} max={questions.length} label="Quiz progress" />
        <span className="shrink-0 text-sm font-bold text-slate-600">{index + 1} of {questions.length}</span>
      </div>

      <fieldset>
        <legend className="text-lg font-extrabold sm:text-xl">{q.question}</legend>
        {/* Native radio buttons: arrow keys, Space and screen readers work without custom code.
            The round radio is visually hidden (still focusable); the card shows the state and the focus ring. */}
        <div className="mt-4 grid gap-3">
          {q.options.map((opt, i) => {
            const isChoice = choice === i;
            const isAnswer = i === q.correctIndex;
            let style = isChoice ? "border-sky-500 bg-sky-50" : "border-slate-200 bg-white hover:bg-slate-50";
            if (checked && isAnswer) style = "border-brand-500 bg-brand-50";
            else if (checked && isChoice) style = "border-red-400 bg-red-50";
            return (
              <label
                key={i}
                className={`flex items-center gap-3 rounded-2xl border-2 border-b-4 p-3.5 text-left font-semibold transition has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#1d6fd6] ${checked ? "cursor-default" : "cursor-pointer"} ${style}`}
              >
                <input
                  type="radio"
                  name={`${groupId}-q${index}`}
                  value={i}
                  checked={isChoice}
                  disabled={checked && !isChoice}
                  onChange={() => { if (!checked) setChoice(i); }}
                  className="sr-only"
                />
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border-2 border-slate-200 bg-white text-sm font-black" aria-hidden>
                  {LETTERS[i]}
                </span>
                <span className="flex-1">{opt}</span>
                {checked && isAnswer && <span className="flex items-center gap-1 text-sm font-bold text-brand-700"><CheckCircle2 size={18} aria-hidden /> Correct answer</span>}
                {checked && isChoice && !isAnswer && <span className="flex items-center gap-1 text-sm font-bold text-red-700"><XCircle size={18} aria-hidden /> Your answer</span>}
              </label>
            );
          })}
        </div>
      </fieldset>

      {checked && (
        <div role="status" className={`mt-4 rounded-2xl p-4 ${correct ? "bg-brand-100 text-brand-800" : "bg-red-50 text-red-800"}`}>
          <p className="flex items-center gap-2 text-lg font-black">
            {correct ? <><CheckCircle2 aria-hidden /> Correct!</> : <><XCircle aria-hidden /> Not quite</>}
          </p>
          {!correct && <p className="mt-1 font-semibold">Correct answer: {q.options[q.correctIndex]}</p>}
          <p className="mt-1 text-ink">{q.explanation}</p>
        </div>
      )}

      <div className="mt-5">
        {checked ? (
          <Button className="w-full sm:w-auto" onClick={next}>{isLast ? "See my score" : "Next question"}</Button>
        ) : (
          <Button className="w-full sm:w-auto" onClick={check} disabled={choice === null}>Check answer</Button>
        )}
      </div>
    </div>
  );
}
