// OCR = Optical Character Recognition: reading text from a picture.
// Tesseract downloads its English language data (~10 MB) on first use and caches it
// in backend/.cache/tesseract, so the very first image needs an internet connection.
import path from "path";
import { createWorker, type Worker } from "tesseract.js";

const CACHE_DIR = path.resolve(__dirname, "../../../.cache/tesseract");

let workerPromise: Promise<Worker> | null = null;
let queue: Promise<unknown> = Promise.resolve();

function getWorker(): Promise<Worker> {
  // Creating a worker is slow, so we create one and reuse it.
  workerPromise ??= createWorker("eng", 1, { cachePath: CACHE_DIR }).catch((err) => {
    workerPromise = null; // allow a retry next time
    throw err;
  });
  return workerPromise;
}

export async function extractImageText(buffer: Buffer): Promise<string> {
  // One worker handles one image at a time, so requests wait in a simple queue.
  const job = queue.then(async () => {
    const worker = await getWorker();
    const { data } = await worker.recognize(buffer);
    return data.text;
  });
  queue = job.catch(() => undefined);
  return job;
}
