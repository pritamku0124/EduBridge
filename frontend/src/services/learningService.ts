import { api } from "./api";
import type { OutputType } from "../types";
import type { LearningSession, ProgressStats, Reward } from "../types/learning";

type SessionResponse = { session: LearningSession };

export const learningService = {
  generate: (materialId: string, outputs: OutputType[], language: string) =>
    api<SessionResponse>("/learning/generate", { method: "POST", body: { materialId, outputs, language } }),

  get: (id: string) => api<SessionResponse>(`/learning/sessions/${id}`),

  complete: (id: string, section: OutputType) =>
    api<SessionResponse & { reward: Reward; progress?: ProgressStats }>(`/learning/sessions/${id}/complete`, { method: "PATCH", body: { section } }),

  retry: (id: string, section: OutputType) =>
    api<SessionResponse>(`/learning/sessions/${id}/retry`, { method: "POST", body: { section } }),

  remove: (id: string) => api<void>(`/learning/sessions/${id}`, { method: "DELETE" }),
};
