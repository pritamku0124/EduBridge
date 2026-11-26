// Claude (Anthropic) provider. Sends the source + one task, asks for JSON matching a schema
// (structured outputs), and converts every kind of failure into a friendly AiError.
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";
import { env } from "../../config/env";
import { SYSTEM_PROMPT } from "./prompts";
import { AiError, buildSourceBlock, buildTaskBlock, type Effort, type SourceDoc } from "./shared";

let client: Anthropic | null = null;
let clientKey = "";
function getClient(): Anthropic {
  // Created on first use, and re-created if the key in .env changes.
  // The key comes only from backend/.env, never from the browser.
  if (!client || clientKey !== env.anthropicApiKey) {
    client = new Anthropic({ apiKey: env.anthropicApiKey, timeout: 180_000, maxRetries: 2 });
    clientKey = env.anthropicApiKey;
  }
  return client;
}

export async function generateWithClaude<S extends z.ZodType>(schema: S, task: string, source: SourceDoc, effort: Effort): Promise<z.infer<S>> {
  try {
    const response = await getClient().beta.messages.parse({
      model: env.aiModel,
      max_tokens: 16000,
      // If the model declines (a safety refusal), the API re-runs the request on a suitable fallback model.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort, format: betaZodOutputFormat(schema) },
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [
            // The source is identical for every format, so it's marked cacheable:
            // retries and later requests on the same material cost less.
            { type: "text", text: buildSourceBlock(source), cache_control: { type: "ephemeral" } },
            { type: "text", text: buildTaskBlock(task) },
          ],
        },
      ],
    });

    if (response.stop_reason === "refusal") throw new AiError("The AI couldn't create this section for this material.", false);
    if (response.stop_reason === "max_tokens") throw new AiError("This section came out too long to finish. Please try again.", true);
    if (!response.parsed_output) throw new AiError("The AI's answer couldn't be read. Please try again.", true);
    return response.parsed_output as z.infer<S>;
  } catch (err) {
    if (err instanceof AiError) throw err;
    // Most specific error types first
    if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
      console.error("Claude auth error:", err.message);
      throw new AiError("The AI key isn't working. The app owner should check ANTHROPIC_API_KEY in backend/.env.", false);
    }
    if (err instanceof Anthropic.RateLimitError) throw new AiError("The AI is busy right now. Please wait a moment and try again.", true);
    if (err instanceof Anthropic.BadRequestError || err instanceof Anthropic.NotFoundError) {
      console.error("Claude request rejected:", err.message);
      throw new AiError("The AI couldn't process this request. The app owner should check AI_MODEL in backend/.env.", false);
    }
    if (err instanceof Anthropic.APIConnectionError) throw new AiError("We couldn't reach the AI service. Check the internet connection and try again.", true);
    if (err instanceof Anthropic.APIError) {
      console.error(`Claude API error ${err.status}:`, err.message);
      throw new AiError("The AI service had a problem. Please try again.", true);
    }
    console.error("Unexpected Claude error:", err);
    throw new AiError("Something went wrong while generating. Please try again.", true);
  }
}
