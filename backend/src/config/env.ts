// Reads settings from backend/.env, so the rest of the code imports `env`
// instead of touching process.env directly.
//
// AI settings (key, model, effort) are also re-read whenever .env is saved, so adding
// your API key takes effect without restarting the server.
import fs from "fs";
import path from "path";
import dotenv from "dotenv";

const ENV_PATH = path.resolve(__dirname, "../../.env");

dotenv.config({ path: ENV_PATH });

type Effort = "low" | "medium" | "high";

type Provider = "claude" | "gemini";

function readAiSettings() {
  const anthropicApiKey = (process.env.ANTHROPIC_API_KEY ?? "").trim();
  const geminiApiKey = (process.env.GEMINI_API_KEY ?? "").trim();
  const requested = (process.env.AI_PROVIDER ?? "").trim().toLowerCase();
  // AI_PROVIDER wins if set; otherwise use whichever provider has a key (Gemini if only it has one).
  const aiProvider: Provider =
    requested === "gemini" || requested === "claude" ? requested : geminiApiKey && !anthropicApiKey ? "gemini" : "claude";
  return {
    aiProvider,
    anthropicApiKey,
    aiModel: process.env.AI_MODEL || "claude-opus-5-5",
    geminiApiKey,
    geminiModel: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    // How hard Claude thinks: low | medium | high. Lower = faster and cheaper. (Not used by Gemini.)
    // FORCE_DEMO_MODE=true: never call the AI, even with a key. For a public demo link, so
    // strangers can't use up the quota; the key can stay in .env for later.
    forceDemo: ["true", "1", "yes"].includes((process.env.FORCE_DEMO_MODE ?? "").trim().toLowerCase()),
    aiEffort: (["low", "medium", "high"].includes(process.env.AI_EFFORT ?? "") ? process.env.AI_EFFORT : "medium") as Effort,
  };
}

export const env = {
  // API_PORT first: tools often set PORT for the frontend server, which would clash.
  // Hosts like Render set only PORT, so it's the fallback.
  port: Number(process.env.API_PORT ?? process.env.PORT ?? 4000),
  host: process.env.API_HOST ?? "0.0.0.0",
  jwtSecret: process.env.JWT_SECRET ?? "",
  // Behind a host's proxy (Render, etc.) every request seems to come from the proxy, so rate
  // limits would be shared by all visitors. TRUST_PROXY=1 trusts one proxy hop to tell us the
  // real address. Leave it 0 on a laptop: there, trusting it would let anyone fake their address.
  trustProxy: Math.max(0, Number(process.env.TRUST_PROXY ?? 0) || 0),
  ...readAiSettings(),
};

// Refuse to start with a missing or placeholder secret: anyone could forge login tokens.
if (!env.jwtSecret || env.jwtSecret.startsWith("change-this")) {
  console.error("JWT_SECRET is missing or still the placeholder in backend/.env. See README.md.");
  process.exit(1);
}

/** The key and model of the provider currently selected. */
export function activeAi(): { provider: Provider; keyName: string; key: string; model: string } {
  return env.aiProvider === "gemini"
    ? { provider: "gemini", keyName: "GEMINI_API_KEY", key: env.geminiApiKey, model: env.geminiModel }
    : { provider: "claude", keyName: "ANTHROPIC_API_KEY", key: env.anthropicApiKey, model: env.aiModel };
}

/** True when the selected provider has a key; otherwise EduBridge runs in labelled demo mode. */
export function aiEnabled(): boolean {
  return !env.forceDemo && activeAi().key.length > 0;
}

/** Explains the AI mode in logs and /api/health, so a missing key is easy to diagnose. Never includes the key. */
export function aiStatusNote(): string {
  const { provider, keyName, key } = activeAi();
  if (env.forceDemo) return "FORCE_DEMO_MODE is on (in backend/.env or the host's settings), so demo mode is on and no AI quota is used.";
  if (!key) return `${keyName} is empty in backend/.env (check the file is saved), so demo mode is on.`;
  // Google keys come in two formats: older "AIza…" and newer "AQ.…". Claude keys start with "sk-ant-".
  const prefixes = provider === "gemini" ? ["AIza", "AQ."] : ["sk-ant-"];
  if (!prefixes.some((p) => key.startsWith(p))) {
    return `${keyName} is set but doesn't start with ${prefixes.join(" or ")}. Check you copied the whole key into the right line.`;
  }
  return `${provider === "gemini" ? "Gemini" : "Claude"} key loaded.`;
}

export function aiModeSummary(): string {
  const { provider, model } = activeAi();
  const detail = provider === "claude" ? `claude, ${model}, effort ${env.aiEffort}` : `gemini, ${model}`;
  return `AI mode: ${aiEnabled() ? `LIVE (${detail})` : "DEMO"} - ${aiStatusNote()}`;
}

// ---- Live reload of AI settings when .env is saved ----
let lastContent = fs.existsSync(ENV_PATH) ? fs.readFileSync(ENV_PATH, "utf8") : "";
fs.watchFile(ENV_PATH, { interval: 1000 }, () => {
  let content = "";
  try { content = fs.readFileSync(ENV_PATH, "utf8"); } catch { return; }
  if (content === lastContent) return;
  lastContent = content;
  dotenv.config({ path: ENV_PATH, override: true });
  Object.assign(env, readAiSettings());
  console.log(`backend/.env changed - AI settings reloaded. ${aiModeSummary()}`);
  console.log("(Changes to API_PORT, API_HOST or JWT_SECRET still need a server restart.)");
}).unref(); // don't keep the process alive just for this watcher
