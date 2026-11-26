import { api } from "./api";
import type { LearningSession, ProgressOverview, ProgressStats, Reward } from "../types/learning";

export const progressService = {
  get: () => api<ProgressOverview>("/progress"),

  /** Report that the whole audio explanation was listened to (the server verifies the session). */
  audioListened: (sessionId: string) =>
    api<{ reward: Reward; progress: ProgressStats; session: LearningSession }>("/progress/xp", {
      method: "POST",
      body: { activity: "audio_listened", sessionId },
    }),
};
