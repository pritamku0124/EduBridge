// Tests for the plainness measure used by the guardrail (backend/src/utils/readability.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import path from "path";
import { measurable, measurePlainness, plainnessPenalty } from "../src/utils/readability";

const SOURCE = fs.readFileSync(path.resolve(__dirname, "../../samples/microcontrollers.txt"), "utf8");

test("the dense source chapter fails the plainness check", () => {
  const r = measurePlainness(SOURCE, SOURCE);
  assert.equal(r.ok, false);
  assert.ok(r.avgSentenceWords > 18);
});

test("a sentence copied from the source is caught (the real bug found in the audit)", () => {
  const copied = "A microcontroller (MCU) is a compact integrated circuit designed to govern a specific operation in an embedded system. It is small.";
  const r = measurePlainness(copied, SOURCE);
  assert.equal(r.copiedSentences.length, 1);
  assert.equal(r.ok, false);
});

test("short, original sentences pass", () => {
  const r = measurePlainness("A chip runs one job. It is small and cheap. It saves power.", SOURCE);
  assert.equal(r.ok, true);
  assert.equal(r.copiedSentences.length, 0);
});

test("Bangla sentences are split on the danda (।)", () => {
  const r = measurePlainness("এটি একটি চিপ। এটি ছোট। এটি সস্তা।", SOURCE);
  assert.equal(r.sentences, 3);
  assert.equal(r.ok, true);
});

test("a worse attempt gets a higher penalty", () => {
  const good = measurePlainness("A chip runs one job.", SOURCE);
  const bad = measurePlainness(SOURCE, SOURCE);
  assert.ok(plainnessPenalty(bad) > plainnessPenalty(good));
});

test("languages without spaces between words are not measured", () => {
  assert.equal(measurable("Chinese"), false);
  assert.equal(measurable("Bengali"), true);
});

// ---------- Script check (bug found in the Phase 8 live test) ----------
import { wrongScriptWords } from "../src/utils/readability";

// The exact meaning Gemini gave for "ADC" in the live Bengali Bridge: one word is Tamil + Malayalam.
const LIVE_ADC = "যে যন্ত্র தொடര്‍ച്ച ভোল্টেজকে প্রসেসরের বোঝার উপযোগী সংখ্যায় বদলে দেয়।";

test("script check: catches the Tamil/Malayalam word from the live Bengali output", () => {
  assert.deepEqual(wrongScriptWords(LIVE_ADC, "Bengali"), ["தொடര്‍ച്ച"]);
});

test("script check: Bangla with English terms and dandas is fine", () => {
  assert.deepEqual(wrongScriptWords("একটি মাইক্রোকন্ট্রোলার (microcontroller) হলো ছোট চিপ। এটি সস্তা॥", "Bengali"), []);
});

test("script check: Hindi letters are wrong in Bengali but right in Hindi; English allows none", () => {
  assert.deepEqual(wrongScriptWords("এটি चिप", "Bengali"), ["चिप"]);
  assert.deepEqual(wrongScriptWords("यह चिप है।", "Hindi"), []);
  assert.deepEqual(wrongScriptWords("A chip চিপ", "English"), ["চিপ"]);
});
