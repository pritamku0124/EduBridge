// Shapes of materials, sessions and generated content.
// These mirror backend/src/services/ai/schemas.ts — keep the two in sync.
import type { OutputType, SourceKind } from "./index";

export interface MaterialSummary {
  id: string;
  title: string;
  fileType: SourceKind;
  charCount: number;
  preview: string;
  createdAt: string;
  truncated: boolean;
}

export interface SessionSummary {
  id: string;
  selectedOutputs: OutputType[];
  completedSections: OutputType[];
  completionStatus: "in_progress" | "completed";
  isDemo: boolean;
  createdAt: string;
}

export interface LibraryMaterial extends MaterialSummary {
  sessions: SessionSummary[];
}

// ---- Generated content, one type per format ----
export interface SimpleData {
  title: string;
  overview: string;
  steps: { heading: string; explanation: string }[];
  keyTerms: { term: string; meaning: string }[];
  summary: string;
}
export interface NotesData {
  title: string;
  sections: { heading: string; points: string[] }[];
  definitions: { term: string; definition: string }[];
  keyTakeaways: string[];
}
export interface AudioData {
  script: string;
}
export interface ExamplesData {
  examples: { concept: string; title: string; situation: string; steps: string[]; origin: "from_material" | "extra" }[];
}
export interface QuizData {
  questions: { question: string; options: string[]; correctIndex: number; explanation: string }[];
}
export interface VocabularyData {
  words: { word: string; partOfSpeech: string; pronunciation: string; simpleMeaning: string; explanation: string; exampleSentence: string }[];
}
export interface TranslationData {
  language: string;
  title: string;
  paragraphs: string[];
  note: string;
}

/** One Bridge row: the learner's original paragraph, a simple version, and tappable terms. */
export interface BridgeParagraph {
  original: string;
  plain: string;
  terms: { term: string; meaning: string }[];
}
export interface BridgeData {
  paragraphs: BridgeParagraph[];
  note: string;
}

export interface OutputDataMap {
  bridge: BridgeData;
  simple: SimpleData;
  notes: NotesData;
  audio: AudioData;
  examples: ExamplesData;
  quiz: QuizData;
  vocabulary: VocabularyData;
  translation: TranslationData;
}

export type SectionResult =
  | { status: "ready"; data: unknown }
  | { status: "error"; message: string; retryable: boolean }
  | { status: "unavailable"; message: string };

// ---- Gamification ----
export interface Reward {
  xpGained: number;
  newAchievements: string[];
}

export interface ProgressStats {
  totalXP: number;
  currentStreak: number;
  longestStreak: number;
  completedLessons: number;
}

export interface ProgressOverview {
  progress: ProgressStats;
  weekly: { day: string; xp: number }[];
  quiz: { attempts: number; accuracy: number | null };
  history: { label: string; title: string; xp: number; createdAt: string }[];
  achievements: { achievementType: string; unlockedAt: string }[];
  hasActivity: boolean;
}

export interface QuizSummary {
  sessionId: string;
  title: string;
  questionCount: number;
  attempts: number;
  bestScore: number | null;
  isDemo: boolean;
  createdAt: string;
}

export interface QuizDetail {
  sessionId: string;
  title: string;
  questions: QuizData["questions"];
  attempts: { score: number; totalQuestions: number; completedAt: string }[];
}

export interface QuizResult {
  score: number;
  total: number;
  percentage: number;
  firstAttempt: boolean;
}

export interface LearningSession extends SessionSummary {
  materialId: string;
  title: string;
  fileType: SourceKind;
  content: { language: string; explainLanguage?: string; sections: Partial<Record<OutputType, SectionResult>> };
}
