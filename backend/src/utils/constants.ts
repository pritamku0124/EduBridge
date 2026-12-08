// Values shared by validation and (later) the AI service.
// Order matters: it's the order of the cards and of the Studio sections. Bridge, the core feature, comes first.
export const OUTPUT_TYPES = ["bridge", "simple", "notes", "audio", "examples", "quiz", "vocabulary", "translation"] as const;
export type OutputType = (typeof OUTPUT_TYPES)[number];

export const LANGUAGES = [
  "English", "Hindi", "Bengali", "Tamil", "Telugu", "Marathi", "Kannada",
  "Spanish", "French", "German", "Arabic", "Portuguese", "Chinese", "Japanese",
] as const;
