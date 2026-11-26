// File helpers for the upload page: validation, size formatting, kind detection.
import type { SourceKind } from "../types";

export const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB (the backend enforces this too)
export const MIN_TEXT_CHARS = 50;
export const ACCEPT = ".pdf,.png,.jpg,.jpeg,.webp,.txt";

const ALLOWED: Record<string, SourceKind> = {
  "application/pdf": "pdf",
  "image/png": "image",
  "image/jpeg": "image",
  "image/webp": "image",
  "text/plain": "text",
};

export function kindForFile(file: File): SourceKind | null {
  if (ALLOWED[file.type]) return ALLOWED[file.type];
  // Some systems report an empty type; fall back to the extension
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (ext === "pdf") return "pdf";
  if (ext && ["png", "jpg", "jpeg", "webp"].includes(ext)) return "image";
  if (ext === "txt") return "text";
  return null;
}

/** Returns a friendly error message, or null when the file is fine. */
export function validateFile(file: File): string | null {
  if (!kindForFile(file)) return "That file type isn't supported. Please use a PDF, an image (PNG, JPG, WEBP) or a .txt file.";
  if (file.size === 0) return "That file is empty.";
  if (file.size > MAX_FILE_BYTES) return `That file is ${formatBytes(file.size)}. The limit is ${formatBytes(MAX_FILE_BYTES)}.`;
  return null;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** "chapter_1-microcontrollers.pdf" -> "Chapter 1 microcontrollers" */
export function titleFromFileName(name: string): string {
  const base = name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
  return base.charAt(0).toUpperCase() + base.slice(1);
}
