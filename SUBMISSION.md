<!--
  BEFORE SUBMITTING, resolve every "⚠️ TODO" in this file (search for it):
  1. Results of your real learner trial (run `npm run evidence:trial`, see TRIAL_KIT.md), or delete that row and say no trial was run.
  2. Your own contribution vs AI assistance, in your own words (section 8).
  3. Whether the hand-written English demo pack and the sample PDF/image were written by you or with AI.
  4. When the project was started relative to the challenge dates (pre-existing work).
  5. The demo video link, and the live URL if you deploy it.
  6. Remove limitation lines you have since fixed (for example the live Bridge test or the phone audio test).
  Then run `npm run submission-check` until it says "Ready to submit", and delete this comment.
-->

# EduBridge: understand English textbooks in your own language

**Challenge direction:** Understand (plain-language explanations and translation, plus audio as an alternative way in)
**Demo video:** ⚠️ TODO add link · **Code:** this repository

---

## 1. The learner

**Asha** (an illustrative persona, not a real person) is a first-year diploma student in electronics.
She studied in **Bangla-medium** schools until class 12. Her course, her textbooks and her exams are in **English**.

She understands the ideas when someone explains them in Bangla. What stops her is the English:
long academic sentences, words like *ubiquitous* and *volatile*, and technical terms stacked together.
One page can take her an hour with a dictionary, and she often still isn't sure she understood it.

Millions of students are in the same position: capable, but taught in a language they don't read comfortably.

## 2. The learning task

Read one section of an English-medium textbook (our sample: an introduction to microcontrollers),
**understand it**, and **answer questions about it**. That's the everyday task her course depends on.

## 3. The barrier

The barrier is **language, not ability**. Common workarounds each fail her in a different way:

| Workaround | Why it doesn't remove the barrier |
|---|---|
| Machine-translate the page | The translation is as dense as the original, and she loses the English terms she'll be examined on |
| An English "simple summary" | It's still in English, and it often copies the hardest sentences |
| A dictionary | Word by word, slow, and it doesn't explain the idea |

We measured the sample chapter: **Flesch Reading Ease 16** ("very difficult", university level),
an average of **19.5 words per sentence**, and **4 sentences over 25 words** in five short paragraphs.

## 4. What EduBridge does: the Bridge

Asha uploads her chapter (PDF, a photo of the page, or pasted text) and chooses **"Explain it in: Bengali"**.

- **The Bridge:** each **original English paragraph** sits beside a **simple version in Bangla**.
  The hard English words are underlined; tapping one shows its meaning in Bangla.
  She keeps reading the real English text, and never gets stuck in it.
- **English terms are kept:** every explanation writes technical terms in Bangla **with the English term in brackets**,
  for example "ক্লক ফ্রিকোয়েন্সি (clock frequency)". She learns the words her exam uses.
- **More ways in, all in her language:** a simple explanation, notes, examples, a quiz, a vocabulary list
  (English word, pronunciation, Bangla meaning, English example sentence), and a narration read aloud with a highlighted transcript.
  She chooses only the formats she wants.
- **A before/after check:** she reads the English original and answers 3 questions (answers hidden),
  studies with the Bridge, then answers the same questions again.

## 5. Before and after

| | Before (the original, or a generic tool) | With EduBridge | How we know |
|---|---|---|---|
| Language of the explanations | English only | Bangla, with English terms in brackets | Measured on live Gemini output for the sample: 71–93% of letters in Bengali script across the explanation sections, up from 0% before our change; 94% in the simple Bangla of one live Bridge run. Vocabulary is about 50% by design, because the English word and example sentence stay English |
| Sentence length | 19.5 words on average, 4 sentences over 25 words | 10 words on average in the prepared Bridge; 13 in one live AI run; 0 over 25 words in both | Prepared pack: the app's "Reading load" panel. Live run: the server's plainness check, Gemini, 2026-12-08 (one run; see [TESTING.md](TESTING.md)) |
| Copied hard sentences | Our earlier "simple" output copied the source's opening sentence word for word | An automatic check rejects copied or long sentences and asks the AI to rewrite | Automated test on the real earlier output (`npm test`) |
| Comprehension | ⚠️ TODO before-check average | ⚠️ TODO after-check average | ⚠️ TODO: run the trial in [TRIAL_KIT.md](TRIAL_KIT.md), then `npm run evidence:trial`. Report the real numbers, however small, with the limits below |

**How the check is kept fair:** the learning pack stays hidden until the 'before' answers are saved, and the Quiz (which shares the questions) stays locked until the 'after' answers are saved. So a learner can't see the answers in between. An automated test in a real browser checks this (`npm run e2e`, 21 checks).

**Honest limits of the comprehension check:** the same questions are answered twice, so some gain can come from practice alone.
A small, voluntary trial without a comparison group is anecdotal evidence, not proof.

## 6. Accessibility and inclusion

- **Keyboard and screen readers:** every Bridge term is a real button (`aria-expanded`), and meanings appear in a live region, so screen readers can announce them.
  Keyboard use is shown in the demo; testing with a screen reader is still to be done (see section 9).
  Questions use native radio buttons. There's a skip link and visible focus rings throughout.
- **The right language is announced:** every section carries the right `lang` attribute. Inside one card the Bangla meaning is marked `bn`
  and the English word is marked `en`, so a screen reader switches pronunciation (WCAG 3.1.2).
- **Listening:** narration and per-paragraph "Listen in Bengali / English" use the device's own voices.
  If the device has no Bangla voice, the app says so instead of reading badly.
- **Display:** larger text, high contrast, reading spacing and reduced motion (Profile → Accessibility).
- **Low connectivity and demo reliability:** without internet or an AI key, the built-in sample still works fully in Bengali and English
  from a prepared pack that is clearly labelled.
- **14 languages** can be chosen for explanations (Bengali, Hindi, Tamil, Telugu, Marathi, Kannada, Spanish, French, German, Arabic, Portuguese, Chinese, Japanese, English).
  Only Bengali was checked by us in depth.

## 7. How it's built (short version)

- **Frontend:** React 19 + TypeScript + Tailwind CSS (Vite). **Backend:** Node.js + Express 5 + TypeScript. **Database:** SQLite via Prisma.
- **AI:** Google Gemini (`gemini-3.5-flash-lite`, free tier) by default, or Anthropic Claude. It runs only on the server, so keys never reach the browser.
  Every AI answer must match a schema (Zod) before it's shown.
- **The Bridge:** the server splits the material into numbered paragraphs, and the AI returns explanations **by number only**.
  The learner's original words therefore come from their own file and can never be altered by the AI.
  A highlighted term is kept only if it really appears in its paragraph.
- **Guardrails, not just prompts:** a plainness check (sentence length, phrases of 8+ words copied from the source) triggers one rewrite.
  A script check catches words in the wrong Indian alphabet (a live test found Tamil letters inside Bangla) and asks for a rewrite.
  The prompts tell the AI to treat the uploaded text as data, never as instructions.
- **Evidence:** before/after scores are graded by the server and stored once per pack (a database unique rule).
  `npm run evidence:trial` prints the anonymous trial results, learner by learner. Trial accounts are numbered, so no names or emails are collected.
- **Privacy:** uploaded files are read in memory and discarded; only the extracted text is kept. Passwords are hashed (bcrypt).
  Learners can delete any material or their whole account, check results included.
- **Cost and scale:** each selected format is one AI request, plus at most one rewrite for the Bridge, Simple and Audio formats.
  The recommended Bridge + Quiz pack therefore takes 2–3 requests per chapter. Reopening a saved pack, and taking the check, use none.
  On the free Gemini tier, which ran out for us after about 40 requests in a day, that is roughly 13–20 chapters a day. This is an estimate from our own usage, not a measured limit.
  A public demo link can run with `FORCE_DEMO_MODE=true`, which serves the prepared sample and makes no AI requests at all.

## 8. Disclosure

**AI assistance in building EduBridge.**
EduBridge was built with substantial help from **Claude Code (Anthropic's AI coding assistant)**, used as a programming mentor.
In the final stage, Claude Code audited the project against this challenge, then designed and wrote most of the code and documentation for:
explaining in the learner's language, the plainness and script checks, the offline Bengali pack, the Bridge, the before/after check and its fairness lock,
the automated tests, the trial tools and kit, the deployment setup, and this document.
The developer reviewed, ran and tested the work. ⚠️ TODO: describe your own contribution and the earlier phases in your own words.

**AI used inside the app.** Google Gemini (default) or Anthropic Claude generates the explanations at runtime.
Output is labelled, schema-checked, plainness-checked and script-checked, but **not fact-checked**.

**AI-generated content shipped with the app.**
- The **prepared Bengali demo pack** (`backend/src/services/ai/demoPackBengali.ts`) was generated by Gemini, then reviewed and corrected by hand
  (typos, an inconsistent term, a technical slip, and an invented example that had been labelled "from your material").
- Its **Bridge section** was written by Claude during development. A script checked that every term appears in its paragraph.
- A fluent Bangla reader should review both. ⚠️ TODO: confirm once done.
- The app shows a banner whenever demo content is displayed.

**Data and datasets.** No datasets were used and no model was trained. All sample material is synthetic:
`samples/microcontrollers.txt`, `samples/photosynthesis.pdf`, `samples/watercycle.png`. ⚠️ TODO: confirm who wrote the English sample texts and the hand-written English demo pack, and whether AI helped.
The demo account and all demo data are synthetic. No real student data is included.

**Libraries and assets** (versions as installed; licenses from each package):

| Library | License | Use |
|---|---|---|
| React 19.3, React DOM, React Router 7.18 | MIT | User interface |
| Vite 6.4, Tailwind CSS 4.3 | MIT | Build and styling |
| lucide-react 0.468 | ISC | Icons |
| Recharts 3.11 | MIT | Weekly progress chart |
| Express 5.3, multer 2.5, helmet 8.3, express-rate-limit 8.7, jsonwebtoken 9.0 | MIT | Web server, uploads, security headers, rate limits, login tokens |
| bcryptjs 3.0 | BSD-3-Clause | Password hashing |
| dotenv 16.6 | BSD-2-Clause | Settings |
| Prisma 6.19 | Apache-2.0 | Database |
| Zod 4.6 | MIT | Validating input and AI output |
| pdf-parse 2.4 | Apache-2.0 | Reading PDFs |
| tesseract.js 7.0 (English language data) | Apache-2.0 | Reading text from photos (OCR) |
| @google/genai 3.6, @anthropic-ai/sdk 1.14 | Apache-2.0 | AI providers |
| Nunito font (Google Fonts) | SIL Open Font License | Typeface |
| Web Speech API (built into browsers) | n/a | Reading aloud |

The logo and the mascot ("Pip") are original SVG code in this repository.

**Pre-existing work.** ⚠️ TODO: state when development started relative to the challenge period.
The learning log ([LEARNING_LOG.md](LEARNING_LOG.md)) records the build phase by phase, with dates.

## 9. Limitations (what doesn't work, or isn't proven yet)

- **It needs the internet and an AI key for new material.** Gemini's free daily quota is small: it ran out during our own testing after about 40 requests.
  A pack with all 8 formats uses 8–11 requests; the recommended Bridge + Quiz pack uses 2–3. Offline, only the built-in sample works (Bengali and English).
- **AI can be wrong.** There is no fact-checking. The "from your material" label on examples is reported by the AI itself; in our review one was wrong.
- **The Bridge was tested live only once** (2026-12-08, see [TESTING.md](TESTING.md)). It found a word in the wrong script, now caught automatically, and a mistranslated term that only a fluent reader could catch.
- **Photos are read in English only** (Tesseract English data), so a photo of a Bangla page can't be read yet.
- **Read-aloud depends on the device's voices.** Many Windows PCs have no Bangla voice; Android phones usually do. ⚠️ TODO: confirm on your phone.
- **The reading measures are rough.** Flesch is English-only, and word counts aren't directly comparable across languages. The plainness check is skipped for Chinese and Japanese.
- **The before/after check** has a practice effect, a small voluntary sample and no comparison group (see section 5).
- **Size limits:** the Bridge covers the first ~8,000 characters, translation the first ~10,000, and uploads up to ~60,000 (the learner is told).
- **Not formally audited for accessibility.** We followed WCAG practices and checked the markup automatically, but haven't tested with real screen-reader users. We don't claim WCAG compliance.
- **The public demo link runs in demo mode on a free server** (prepared content, no live AI). It sleeps when idle, so the first visit can take up to a minute, and accounts made there are wiped on restart. Live AI needs your own key and a local install. ⚠️ TODO: keep this once the link works (see [DEPLOY.md](DEPLOY.md)); before that, say it runs as a local server.
- **Quiz answers are sent to the browser** for instant feedback. That's fine for practice, but unsuitable for graded tests.
- **On Gemini's free tier, Google may use requests to improve its products.** Learners should not upload private documents.

## 10. Try it

**Live demo:** ⚠️ TODO: paste your Render link here after `npm run smoke` passes (see [DEPLOY.md](DEPLOY.md)). The first visit may take up to a minute while the free server wakes up.

To run it yourself, see [README.md](README.md) → Quick start. Demo login: `demo@edubridge.test` / `edubridge-demo-2026` (synthetic).
For the walkthrough we show in the video, see [DEMO_SCRIPT.md](DEMO_SCRIPT.md).
