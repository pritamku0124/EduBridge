// Extracts the text layer from a PDF using pdf-parse v2 (built on the current pdf.js).
// Scanned PDFs (photos of pages) have no text layer, so they come back nearly empty;
// the controller explains that to the student.
import { PDFParse } from "pdf-parse";

export async function extractPdfText(buffer: Buffer): Promise<{ text: string; pages: number }> {
  const parser = new PDFParse({ data: new Uint8Array(buffer) });
  try {
    const result = await parser.getText();
    return { text: result.text, pages: result.total };
  } finally {
    await parser.destroy(); // always free pdf.js memory, even after an error
  }
}
