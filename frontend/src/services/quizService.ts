import { api } from "./api";
import type { ProgressStats, QuizDetail, QuizResult, QuizSummary, Reward } from "../types/learning";

export const quizService = {
  list: () => api<{ quizzes: QuizSummary[] }>("/quiz"),

  get: (sessionId: string) => api<{ quiz: QuizDetail }>(`/quiz/${sessionId}`),

  /** Sends the chosen answers; the SERVER grades them and decides the XP. */
  submit: (sessionId: string, answers: number[]) =>
    api<{ result: QuizResult; reward: Reward; progress: ProgressStats }>("/quiz/submit", { method: "POST", body: { sessionId, answers } }),
};
