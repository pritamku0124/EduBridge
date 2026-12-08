// Guards the offline demo: if the sample text, the schemas or the Bengali pack change in a way
// that would break the demo in front of judges, these tests fail first.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import path from "path";
import { SAMPLE_PACK_BENGALI } from "../src/services/ai/demoPackBengali";
import { demoExplainLanguage, generateDemoSection } from "../src/services/ai/demoContent";
import { OUTPUT_SCHEMAS } from "../src/services/ai/schemas";
import { OUTPUT_TYPES } from "../src/utils/constants";
import { splitParagraphs } from "../src/utils/text";
import { wrongScriptWords } from "../src/utils/readability";

const TEXT = fs.readFileSync(path.resolve(__dirname, "../../samples/microcontrollers.txt"), "utf8");
const SAMPLE = { title: "Microcontrollers", text: TEXT };

test("the Bengali pack has every format, and each matches its schema", () => {
  for (const type of OUTPUT_TYPES) {
    assert.ok(SAMPLE_PACK_BENGALI[type], `missing ${type}`);
    OUTPUT_SCHEMAS[type].parse(SAMPLE_PACK_BENGALI[type]); // throws if the shape is wrong
  }
});

test("the Bridge originals still match the sample text exactly", () => {
  assert.deepEqual(SAMPLE_PACK_BENGALI.bridge.paragraphs.map((p) => p.original), splitParagraphs(TEXT));
});

test("every Bridge term appears in its own paragraph (so it can be underlined)", () => {
  for (const [i, p] of SAMPLE_PACK_BENGALI.bridge.paragraphs.entries()) {
    for (const t of p.terms) assert.ok(p.original.toLowerCase().includes(t.term.toLowerCase()), `paragraph ${i + 1}: "${t.term}"`);
  }
});

test("every quiz question has 4 options and a valid answer", () => {
  for (const q of SAMPLE_PACK_BENGALI.quiz.questions) {
    assert.equal(q.options.length, 4);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
  }
  assert.ok(SAMPLE_PACK_BENGALI.quiz.questions.length >= 3, "the before/after check needs at least 3 questions");
});

test("the pack's text is Unicode-normalized (NFC), so search and speech behave", () => {
  const json = JSON.stringify(SAMPLE_PACK_BENGALI);
  assert.equal(json, json.normalize("NFC"));
});

test("demo mode: Bengali sample is labelled Bengali; other languages honestly fall back to English", () => {
  assert.equal(demoExplainLanguage(SAMPLE, "Bengali"), "Bengali");
  assert.equal(demoExplainLanguage(SAMPLE, "Tamil"), "English");
  assert.equal(demoExplainLanguage({ title: "x", text: "Some other material." }, "Bengali"), "English");
});

test("demo mode: the English sample has no Bridge (it needs the AI)", () => {
  assert.equal(generateDemoSection("bridge", SAMPLE, "English").status, "unavailable");
  assert.equal(generateDemoSection("bridge", SAMPLE, "Bengali").status, "ready");
});

test("the pack has no words in the wrong script (e.g. Tamil letters inside Bangla)", () => {
  assert.deepEqual(wrongScriptWords(JSON.stringify(SAMPLE_PACK_BENGALI), "Bengali"), []);
});
