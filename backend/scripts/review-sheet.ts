// Builds docs/bangla-review.md: the prepared Bengali demo pack laid out for a fluent Bangla reader,
// with each English original next to its Bangla text and space for corrections.
// Run from the project root:  npm run review-sheet
// The reviewer never needs to open code; you copy their corrections into demoPackBengali.ts.
import fs from "fs";
import path from "path";
import { SAMPLE_PACK_BENGALI as P } from "../src/services/ai/demoPackBengali";

const OUT = path.resolve(__dirname, "../../docs/bangla-review.md");
const lines: string[] = [];
const add = (...l: string[]) => lines.push(...l);
let n = 0;
/** One numbered item with a place for the reviewer's verdict. */
function item(bangla: string, english?: string) {
  n++;
  add(`**${n}.**${english ? ` *English:* ${english}` : ""}`, "", `> ${bangla.replace(/\n/g, "\n> ")}`, "", "OK ☐   Needs change ☐   Correction: ______________________________", "");
}

add(
  "# Bangla review sheet: EduBridge demo pack",
  "",
  "Thank you for reviewing! This is the Bangla text that learners and judges will see for the sample chapter on microcontrollers.",
  "It was written by AI, then checked by a non-fluent developer. We need a fluent reader.",
  "",
  "**For each item, please tick OK or Needs change.** Look for:",
  "1. **Wrong meaning:** the Bangla says something different from the English (especially technical terms).",
  "2. **Unnatural Bangla:** grammar, spelling or a phrase no one would say.",
  "3. **Too hard:** a 14-year-old Bangla-medium student wouldn't understand it.",
  "4. **Mixed scripts or garbled letters.**",
  "",
  "English words in brackets, like (microcontroller), are deliberate: the exam is in English, so learners need those words.",
  "",
  "Reviewer name (optional): __________   Date: __________   Time spent: ______",
  "",
  "---",
  "",
  "## Part 1: Most important (shown in the demo)",
  "",
  "### The Bridge: simple Bangla beside each English paragraph",
  "",
);
P.bridge.paragraphs.forEach((p, i) => {
  add(`#### Paragraph ${i + 1}`, "", `*English original:* ${p.original}`, "");
  item(p.plain);
  for (const t of p.terms) item(t.meaning, `meaning of the term "${t.term}"`);
});

add("### The before/after check: the first 3 quiz questions", "");
for (const q of P.quiz.questions.slice(0, 3)) {
  item([q.question, ...q.options.map((o, j) => `${"ABCD"[j]}. ${o}${j === q.correctIndex ? "  ✓ (correct answer)" : ""}`)].join("\n"));
}

add("### Audio script (read aloud by the phone)", "");
item(P.audio.script);

add("---", "", "## Part 2: If you have time", "", "### Simple explanation", "");
item(P.simple.overview);
for (const s of P.simple.steps) item(`${s.heading}: ${s.explanation}`);
for (const t of P.simple.keyTerms) item(t.meaning, `meaning of "${t.term}"`);
item(P.simple.summary);

add("### Remaining quiz questions", "");
for (const q of P.quiz.questions.slice(3)) {
  item([q.question, ...q.options.map((o, j) => `${"ABCD"[j]}. ${o}${j === q.correctIndex ? "  ✓ (correct answer)" : ""}`)].join("\n"));
}
add("### Quiz explanations", "");
for (const q of P.quiz.questions) item(q.explanation);

add("### Vocabulary (the English word stays English; please check the Bangla meaning)", "");
for (const w of P.vocabulary.words) item(`${w.simpleMeaning}\n${w.explanation}`, w.word);

add("### Notes", "");
for (const s of P.notes.sections) item(`${s.heading}\n${s.points.map((p) => `• ${p}`).join("\n")}`);
for (const d of P.notes.definitions) item(d.definition, `definition of "${d.term}"`);
for (const k of P.notes.keyTakeaways) item(k);

add("### Real-life examples", "");
for (const e of P.examples.examples) item(`${e.title}\n${e.situation}\n${e.steps.map((s) => `• ${s}`).join("\n")}`);

add("### Full translation", "");
P.translation.paragraphs.forEach((p) => item(p));

add("---", "", "Overall, would this help a Bangla-medium student understand the English chapter? Comments:", "", "______________________________________________", "");

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, lines.join("\n"));
console.log(`Wrote ${path.relative(process.cwd(), OUT)} with ${n} items to review.`);
