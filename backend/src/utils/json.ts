// SQLite stores arrays as JSON text. This reads them back safely.
export function parseJsonArray(text: string | null | undefined): string[] {
  try {
    const value = JSON.parse(text ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}
