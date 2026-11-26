// Values shared by validation and (later) the AI service.
export const OUTPUT_TYPES = ["simple", "notes", "audio", "examples", "quiz", "vocabulary", "translation"] as const;
export type OutputType = (typeof OUTPUT_TYPES)[number];

export const LANGUAGES = [
  "English", "Hindi", "Bengali", "Tamil", "Telugu", "Marathi", "Kannada",
  "Spanish", "French", "German", "Arabic", "Portuguese", "Chinese", "Japanese",
] as const;
