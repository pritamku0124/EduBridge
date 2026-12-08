// Gemini (Google) provider. Same job as claudeClient.ts: source + task in,
// schema-shaped JSON out, every failure turned into a friendly AiError.
import { ApiError, GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { env } from "../../config/env";
import { SYSTEM_PROMPT } from "./prompts";
import { AiError, buildSourceBlock, buildTaskBlock, type SourceDoc } from "./shared";

let client: GoogleGenAI | null = null;
let clientKey = "";
function getClient(): GoogleGenAI {
  // Re-created if the key in .env changes. The key never leaves the backend.
  if (!client || clientKey !== env.geminiApiKey) {
    client = new GoogleGenAI({
      apiKey: env.geminiApiKey,
      httpOptions: {
        timeout: 120_000,
        // "Busy" errors (429, 503…) are usually gone a moment later, so the SDK retries
        // automatically: up to 4 attempts, waiting ~1s, 2s, 4s (plus a little randomness).
        retryOptions: { attempts: 4, initialDelay: 1, maxDelay: 8, httpStatusCodes: [408, 429, 500, 502, 503, 504] },
      },
    });
    clientKey = env.geminiApiKey;
  }
  return client;
}

// The free tier copes badly with many requests at the same instant, so at most
// MAX_PARALLEL Gemini calls run at once; the rest wait their turn (a "semaphore").
const MAX_PARALLEL = 3;
let running = 0;
const waiting: (() => void)[] = [];
async function withSlot<T>(fn: () => Promise<T>): Promise<T> {
  if (running >= MAX_PARALLEL) await new Promise<void>((resolve) => waiting.push(resolve));
  running++;
  try {
    return await fn();
  } finally {
    running--;
    waiting.shift()?.();
  }
}

/** Our Zod schema -> plain JSON Schema, which Gemini uses to shape its answer. */
function toGeminiSchema(schema: z.ZodType): Record<string, unknown> {
  const { $schema: _ignored, ...jsonSchema } = z.toJSONSchema(schema) as Record<string, unknown>;
  return jsonSchema;
}

export async function generateWithGemini<S extends z.ZodType>(schema: S, task: string, source: SourceDoc): Promise<z.infer<S>> {
  let text: string | undefined;
  try {
    const response = await withSlot(() => getClient().models.generateContent({
      model: env.geminiModel,
      contents: `${buildSourceBlock(source)}\n\n${buildTaskBlock(task)}`,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseJsonSchema: toGeminiSchema(schema),
        maxOutputTokens: 16384,
      },
    }));

    if (response.promptFeedback?.blockReason) {
      throw new AiError("The AI couldn't create this section for this material.", false);
    }
    const finish = response.candidates?.[0]?.finishReason;
    if (finish === "SAFETY") throw new AiError("The AI couldn't create this section for this material.", false);
    if (finish === "MAX_TOKENS") throw new AiError("This section came out too long to finish. Please try again.", true);
    text = response.text;
  } catch (err) {
    if (err instanceof AiError) throw err;
    if (err instanceof ApiError) {
      // Gemini reports a bad key as 400 ("API key not valid"), or 401/403
      const badKey = err.status === 401 || err.status === 403 || (err.status === 400 && /api key/i.test(err.message));
      if (badKey) {
        console.error("Gemini auth error:", err.status);
        throw new AiError("The AI key isn't working. The app owner should check GEMINI_API_KEY in backend/.env.", false);
      }
      if (err.status === 429) {
        // Logged so the app owner can tell "busy right now" from "daily free quota used up"
        console.error("Gemini 429 (rate or quota limit):", err.message.slice(0, 300));
      }
      if (err.status === 429) throw new AiError("The AI is busy, or today's free limit was reached. Please wait a moment and try again.", true);
      if (err.status === 503 || err.status === 502 || err.status === 504) {
        console.error(`Gemini busy (${err.status}) even after automatic retries`);
        throw new AiError("The AI is very busy right now. Please wait a few seconds and press Try again.", true);
      }
      if (err.status === 400 || err.status === 404) {
        console.error("Gemini request rejected:", err.status, err.message);
        throw new AiError("The AI couldn't process this request. The app owner should check GEMINI_MODEL in backend/.env.", false);
      }
      console.error(`Gemini API error ${err.status}:`, err.message);
      throw new AiError("The AI service had a problem. Please try again.", true);
    }
    // No HTTP status: usually the network (offline, DNS, firewall)
    console.error("Gemini request failed:", err);
    throw new AiError("We couldn't reach the AI service. Check the internet connection and try again.", true);
  }

  // Check the answer really matches our schema before the Studio tries to show it
  try {
    return schema.parse(JSON.parse(text ?? "")) as z.infer<S>;
  } catch {
    throw new AiError("The AI's answer couldn't be read. Please try again.", true);
  }
}
