// Metadata for the learning formats: one place to change titles, icons and colors.
import { ArrowLeftRight, BookA, Headphones, Languages, Lightbulb, ListChecks, NotebookPen, Shapes, type LucideIcon } from "lucide-react";
import type { OutputType } from "../types";

export interface OutputOption {
  id: OutputType;
  title: string;
  description: string;
  icon: LucideIcon;
  tone: string; // Tailwind classes for the icon bubble
}

export const OUTPUT_OPTIONS: OutputOption[] = [
  { id: "bridge", title: "Bridge", description: "Your English text, paragraph by paragraph, beside a simple version in your language. Tap a word to see what it means.", icon: ArrowLeftRight, tone: "bg-indigo-100 text-indigo-700" },
  { id: "simple", title: "Simple Explanation", description: "Complicated ideas in clear, beginner-friendly language.", icon: Lightbulb, tone: "bg-amber-100 text-amber-700" },
  { id: "notes", title: "Notes", description: "Organized, structured notes that are easy to revise.", icon: NotebookPen, tone: "bg-sky-100 text-sky-700" },
  { id: "audio", title: "Audio", description: "Listen to the explanation read aloud.", icon: Headphones, tone: "bg-violet-100 text-violet-700" },
  { id: "examples", title: "Examples", description: "Practical, real-life examples of each concept.", icon: Shapes, tone: "bg-orange-100 text-orange-700" },
  { id: "quiz", title: "Quiz", description: "Interactive questions to check what you understood.", icon: ListChecks, tone: "bg-brand-100 text-brand-700" },
  { id: "vocabulary", title: "Vocabulary", description: "Difficult words with simple meanings and examples.", icon: BookA, tone: "bg-rose-100 text-rose-700" },
  { id: "translation", title: "Translation", description: "The content in the language you choose.", icon: Languages, tone: "bg-teal-100 text-teal-700" },
];

export const OUTPUT_BY_ID = Object.fromEntries(OUTPUT_OPTIONS.map((o) => [o.id, o])) as Record<OutputType, OutputOption>;

/** Keeps selected outputs in a stable, logical order regardless of click order. */
export function sortOutputs(ids: OutputType[]): OutputType[] {
  return OUTPUT_OPTIONS.map((o) => o.id).filter((id) => ids.includes(id));
}

export const LANGUAGES = [
  "English", "Hindi", "Bengali", "Tamil", "Telugu", "Marathi", "Kannada",
  "Spanish", "French", "German", "Arabic", "Portuguese", "Chinese", "Japanese",
];
