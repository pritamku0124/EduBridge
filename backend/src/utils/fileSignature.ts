// The browser-reported file type can be faked (rename virus.exe to notes.pdf).
// So we also check the first bytes of the file — its "magic number".
export type FileKind = "pdf" | "image" | "text";

export function detectKind(buf: Buffer): FileKind | null {
  if (buf.subarray(0, 5).toString("latin1") === "%PDF-") return "pdf";
  if (buf.length > 8 && buf.readUInt32BE(0) === 0x89504e47) return "image"; // PNG
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image"; // JPEG
  if (buf.subarray(0, 4).toString("latin1") === "RIFF" && buf.subarray(8, 12).toString("latin1") === "WEBP") return "image";
  // Plain text: no NUL bytes in the first 8 KB
  if (!buf.subarray(0, 8192).includes(0)) return "text";
  return null;
}

export function kindFromMime(mime: string): FileKind | null {
  if (mime === "application/pdf") return "pdf";
  if (mime.startsWith("image/")) return "image";
  if (mime === "text/plain") return "text";
  return null;
}
