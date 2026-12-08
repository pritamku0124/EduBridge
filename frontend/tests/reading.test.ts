// Tests for the frontend's pure helpers: the reading-load maths and Bridge term highlighting.
// Run from the project root with:  npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { fleschLabel, readingStats, syllables } from "../src/utils/readingStats";
import { findTermRanges } from "../src/components/learning/BridgeView";

test("syllable estimates for common words", () => {
  assert.deepEqual(["cat", "table", "microcontroller", "interrupt", "the"].map(syllables), [1, 2, 5, 3, 1]);
});

test("easy English scores high on Flesch; Bengali gets no Flesch score", () => {
  assert.ok((readingStats("The cat sat on the mat. It was warm.", "English").flesch ?? 0) >= 80);
  assert.equal(readingStats("এটি একটি চিপ। এটি ছোট।", "Bengali").flesch, null);
});

test("Flesch bands", () => {
  assert.equal(fleschLabel(16), "very difficult (university level)");
  assert.equal(fleschLabel(85), "easy");
});

test("term highlighting: longest term wins, no overlaps, reading order", () => {
  const r = findTermRanges("Volatile memory and non-volatile program memory", ["volatile memory", "non-volatile program memory"]);
  assert.deepEqual(r, [{ start: 0, end: 15, term: 0 }, { start: 20, end: 47, term: 1 }]);
});

test("term highlighting is case-insensitive and ignores missing terms", () => {
  assert.equal(findTermRanges("Owing to their low cost", ["owing to"]).length, 1);
  assert.equal(findTermRanges("abc", ["zzz"]).length, 0);
});
