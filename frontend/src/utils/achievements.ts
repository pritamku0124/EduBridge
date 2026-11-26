// The badge catalogue. The backend decides WHEN one unlocks (Phase 4);
// this file decides how each one looks.
import { Award, BookA, Flame, Footprints, Repeat } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface AchievementDef {
  type: string;
  title: string;
  description: string;
  icon: LucideIcon;
  tone: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { type: "first_lesson", title: "First Lesson", description: "Complete your first learning section.", icon: Footprints, tone: "from-brand-400 to-brand-600" },
  { type: "five_day_streak", title: "Five-Day Streak", description: "Learn on 5 days in a row.", icon: Flame, tone: "from-orange-400 to-orange-600" },
  { type: "quiz_champion", title: "Quiz Champion", description: "Score 100% on a quiz.", icon: Award, tone: "from-amber-300 to-amber-500" },
  { type: "vocabulary_explorer", title: "Vocabulary Explorer", description: "Complete 3 vocabulary sections.", icon: BookA, tone: "from-rose-400 to-rose-600" },
  { type: "consistent_learner", title: "Consistent Learner", description: "Complete 10 learning sections.", icon: Repeat, tone: "from-sky-400 to-sky-600" },
];
