// Tests for the server-side AI logic, with a FAKE AI injected through `options.generate`.
// No network and no quota are used: we check OUR code (guardrails, merging, filtering), not the AI.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import path from "path";
import { generateBridge, generateNotes, generateSimpleExplanation, type Options } from "../src/services/ai/generators";
import { AiError } from "../src/services/ai/shared";
import { splitParagraphs } from "../src/utils/text";

const TEXT = fs.readFileSync(path.resolve(__dirname, "../../samples/microcontrollers.txt"), "utf8");
const SOURCE = { title: "Microcontrollers", text: TEXT };
const ORIGINALS = splitParagraphs(TEXT);

/** A fake AI that returns the given answers in order, and records what it was asked. */
function fakeAi(...answers: (() => unknown)[]) {
  const calls: { task: string; text: string }[] = [];
  const generate = (async (_schema: unknown, task: string, source: { text: string }) => {
    calls.push({ task, text: source.text });
    const next = answers[calls.length - 1];
    if (!next) throw new Error("fake AI called too many times");
    return next();
  }) as unknown as NonNullable<Options["generate"]>;
  return { generate, calls };
}

// ---------- Plainness guardrail (Simple Explanation) ----------
const firstPara = ORIGINALS[0];
const copied = { title: "t", overview: firstPara, steps: [{ heading: "h", explanation: firstPara }], keyTerms: [], summary: firstPara };
const plain = { title: "t", overview: "A microcontroller is a tiny computer on one chip.", steps: [{ heading: "h", explanation: "It runs one job. It is cheap." }], keyTerms: [], summary: "Small chip, one job." };

test("guardrail: a copied answer is rewritten, with the copied sentence named in the feedback", async () => {
  const ai = fakeAi(() => copied, () => plain);
  const out = await generateSimpleExplanation(SOURCE, { language: "English", generate: ai.generate });
  assert.equal(out, plain);
  assert.equal(ai.calls.length, 2);
  assert.match(ai.calls[1].task, /copies the source/);
});

test("guardrail: a plain first answer is kept, with no extra AI call", async () => {
  const ai = fakeAi(() => plain);
  const out = await generateSimpleExplanation(SOURCE, { language: "English", generate: ai.generate });
  assert.equal(out, plain);
  assert.equal(ai.calls.length, 1);
});

test("guardrail: if the rewrite fails (AI busy), the learner still gets the first answer", async () => {
  const ai = fakeAi(() => copied, () => { throw new AiError("busy", true); });
  const out = await generateSimpleExplanation(SOURCE, { language: "English", generate: ai.generate });
  assert.equal(out, copied);
});

// ---------- Bridge ----------
const entry = (index: number, extra: object = {}) => ({ index, plain: "A chip runs one job.", terms: [], ...extra });

test("bridge: the AI receives numbered paragraphs, and the originals come from the material itself", async () => {
  const ai = fakeAi(() => ({ paragraphs: ORIGINALS.map((_, i) => entry(i + 1)) }));
  const out = await generateBridge(SOURCE, { language: "Bengali", generate: ai.generate });
  assert.match(ai.calls[0].text, /^\[1\] A microcontroller/);
  assert.deepEqual(out.paragraphs.map((p) => p.original), ORIGINALS);
});

test("bridge: invented, duplicate and over-long terms are dropped; real ones are kept in any case", async () => {
  const terms = [
    { term: "Embedded System", meaning: "m" },
    { term: "embedded system", meaning: "duplicate" },
    { term: "quantum flux", meaning: "invented" },
    { term: "x".repeat(70), meaning: "too long" },
  ];
  const ai = fakeAi(() => ({ paragraphs: ORIGINALS.map((_, i) => entry(i + 1, i === 0 ? { terms } : {})) }));
  const out = await generateBridge(SOURCE, { language: "Bengali", generate: ai.generate });
  assert.deepEqual(out.paragraphs[0].terms.map((t) => t.term), ["Embedded System"]);
});

test("bridge: answers in the wrong order are matched by paragraph number", async () => {
  const ai = fakeAi(() => ({ paragraphs: ORIGINALS.map((_, i) => entry(i + 1, { plain: `P${i + 1}` })).reverse() }));
  const out = await generateBridge(SOURCE, { language: "Bengali", generate: ai.generate });
  assert.deepEqual(out.paragraphs.map((p) => p.plain), ["P1", "P2", "P3", "P4", "P5"]);
});

test("bridge: one missing paragraph is shown empty and the learner is told", async () => {
  const ai = fakeAi(() => ({ paragraphs: [1, 2, 3, 5].map((i) => entry(i)) }));
  const out = await generateBridge(SOURCE, { language: "Bengali", generate: ai.generate });
  assert.equal(out.paragraphs[3].plain, "");
  assert.match(out.note, /1 paragraph/);
});

test("bridge: a mostly empty answer is a clear, retryable error", async () => {
  const ai = fakeAi(() => ({ paragraphs: [entry(1), entry(2)] }));
  await assert.rejects(generateBridge(SOURCE, { language: "Bengali", generate: ai.generate }), (err: unknown) => {
    assert.ok(err instanceof AiError);
    assert.equal(err.retryable, true);
    return true;
  });
});

// ---------- Script check on every format ----------
test("script check: a Bridge with a wrong-script word is rewritten, naming the word", async () => {
  const bad = { paragraphs: ORIGINALS.map((_, i) => entry(i + 1, { plain: i === 2 ? "যে যন্ত্র தொடര്‍ച്ച ভোল্টেজ বদলায়।" : "এটি একটি চিপ।" })) };
  const good = { paragraphs: ORIGINALS.map((_, i) => entry(i + 1, { plain: "এটি একটি চিপ।" })) };
  const ai = fakeAi(() => bad, () => good);
  const out = await generateBridge(SOURCE, { language: "Bengali", generate: ai.generate });
  assert.equal(ai.calls.length, 2);
  assert.match(ai.calls[1].task, /another alphabet.*தொடര്‍ച്ച/);
  assert.equal(out.paragraphs[2].plain, "এটি একটি চিপ।");
});

test("script check: formats without a plainness check (Notes) are checked too", async () => {
  const notes = (word: string) => ({ title: "t", sections: [{ heading: "h", points: [`এটি ${word}`] }], keyTakeaways: [] });
  const ai = fakeAi(() => notes("चिप"), () => notes("চিপ"));
  const out = await generateNotes(SOURCE, { language: "Bengali", generate: ai.generate });
  assert.equal(ai.calls.length, 2);
  assert.deepEqual(out, notes("চিপ"));
});

test("script check: a word quoted from the learner's own material is allowed", async () => {
  const hindiSource = { title: "t", text: "यह एक चिप है। It runs one job." };
  const notes = { title: "t", sections: [{ heading: "h", points: ["এটি চিপ (चिप)।"] }], keyTakeaways: [] };
  const ai = fakeAi(() => notes);
  await generateNotes(hindiSource, { language: "Bengali", generate: ai.generate });
  assert.equal(ai.calls.length, 1);
});
