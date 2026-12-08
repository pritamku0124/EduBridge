// Shared TypeScript types: the "shape" of data moving around the frontend.

/** The seven learning formats a student can pick. */
export type OutputType = "bridge" | "simple" | "notes" | "audio" | "examples" | "quiz" | "vocabulary" | "translation";

export interface ProgressSummary {
  totalXP: number;
  currentStreak: number;
  longestStreak: number;
  completedLessons: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  preferredLanguage: string;
  preferredOutputs: OutputType[];
  createdAt: string;
  progress: ProgressSummary;
}

export type SourceKind = "pdf" | "image" | "text";

/** What the student is preparing on Upload -> Select, before generation.
 *  `material` is the saved material returned by the backend after upload. */
export interface LearningDraft {
  material: import("./learning").MaterialSummary | null;
  selected: OutputType[];
  language: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}
