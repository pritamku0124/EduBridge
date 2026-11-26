// Types shared by every AI provider (Claude, Gemini) and the generators.

/** A friendly, student-safe error. `retryable` decides whether the Studio shows "Try again". */
export class AiError extends Error {
  constructor(message: string, public retryable: boolean) {
    super(message);
  }
}

/** The study material sent to the AI. */
export interface SourceDoc {
  title: string;
  text: string;
}

export type Effort = "low" | "medium" | "high";

/** The user message: the source (as data, inside tags) followed by the task. */
export function buildSourceBlock(source: SourceDoc): string {
  return `<source title="${source.title.replace(/"/g, "'")}">\n${source.text}\n</source>`;
}

export function buildTaskBlock(task: string): string {
  return `<task>\n${task}\n</task>`;
}
