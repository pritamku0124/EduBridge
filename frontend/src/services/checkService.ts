import { api } from "./api";

export interface CheckResult { score: number; total: number; createdAt: string }
export interface CheckState {
  available: boolean;
  total: number;
  before: CheckResult | null;
  after: CheckResult | null;
}

export const checkService = {
  get: (sessionId: string) => api<{ check: CheckState }>(`/checks/${sessionId}`),

  /** Sends the chosen answers; the SERVER grades and stores them (once per phase). */
  submit: (sessionId: string, phase: "before" | "after", answers: number[]) =>
    api<{ check: CheckState }>("/checks", { method: "POST", body: { sessionId, phase, answers } }),
};
