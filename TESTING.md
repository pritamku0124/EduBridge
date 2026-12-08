# Testing record

What has been tested, how, and what we found. A blank **Result** means the test hasn't been done yet: we never fill one in without doing it.

| Area | Status |
|---|---|
| A. Automated tests | ✅ 33 pass (`npm test`), browser test 21/21 (`npm run e2e`), deployment rehearsal 13/13 (`npm run smoke`) |
| B. Live AI test of the Bridge | ✅ Done 2026-12-08: found 2 problems; 1 fixed in code, 1 for the Bangla reviewer |
| C. Fluent Bangla review of the demo pack | ⏳ Not done yet |
| D. Phone: Bangla audio and mobile layout | ⏳ Not done yet |
| E. Screen reader (NVDA on Windows) | ⏳ Not done yet |

---

## A. Automated tests

Run from the project root: `npm test`. They use a **fake AI**, so they need no internet and no quota. They cover:
- the plainness guardrail;
- the script check;
- Bridge merging and term filtering;
- that the demo pack still matches the sample;
- the reading-load maths.

`npm run preflight` checks the demo setup (settings, database, demo account, demo pack, builds).

**Browser test:** `npm run e2e -- <url>` drives headless Chrome or Edge through the before/after check (21 checks). It confirms that the pack stays hidden before step 1, the Quiz stays locked until step 3, and Skip works. It refuses to run if the app is in live AI mode, so it can't spend quota.
Last run 2026-12-08 against a local production server: 21/21.

**Deployment rehearsal:** a clean clone built and started with Render's exact commands (no `.env`, `PORT=10000`), then `npm run smoke` passed 13/13 (2026-12-08).

## B. Live AI test of the Bridge (2026-12-08)

**Setup:** the sample chapter (`samples/microcontrollers.txt`) was explained in Bengali with Gemini `gemini-3.5-flash-lite` (free tier). This was one run, measured by the app's own code.

| Measure | Result |
|---|---|
| AI requests | 1 (it passed the checks, so no rewrite was needed) |
| Time | 14 s |
| Paragraphs explained | 5 of 5 |
| Share of letters in Bengali script (simple versions) | 94% (the rest are English terms in brackets, as intended) |
| Average sentence length | 13 words (the original chapter: 19.5) |
| Sentences over 25 words / sentences copied from the original | 0 / 0 |
| Terms kept (each verified to appear in its paragraph) | 8: microcontroller, microprocessor, fetch-decode-execute cycle, clock frequency, GPIO, ADC, interrupts, ISR |

**Problems found by reading the output (the numbers didn't show them):**
1. **Garbled letters.** The meaning of "ADC" contained a word made of Tamil and Malayalam letters (`தொடര്‍ച്ച`) inside the Bengali sentence.
   **Fixed:** every AI answer, in every format, is now checked for words in the wrong Indian script. If one is found, the AI is asked once more, naming the word. This live example is now an automated test.
2. **A factual slip.** "GPIO" (General-Purpose Input/Output) was rendered as জেনারেলাইজড ("generalized").
   No code check can catch this, which is why a fluent reviewer matters (section C). The prepared demo pack doesn't have this error.

**Limit:** one run is a spot check, not a measure of how often such problems happen.

## C. Fluent Bangla review of the demo pack

The prepared Bengali pack is what judges see in the demo, so a fluent reader must check it.

1. Run `npm run review-sheet`. It writes [docs/bangla-review.md](docs/bangla-review.md) with 77 items: the English original beside the Bangla, and an OK / Needs change box for each.
2. Give it to a fluent Bangla reader (printed, or as a PDF). Part 1 (Bridge, the 3 check questions, audio) is the priority, about 20 minutes.
3. **Please ask them to look at:** in the audio script, "সাধারণ কম্পিউটারের মতো এর বাইরে থেকে মেমরি বা অন্য যন্ত্র লাগাতে হয় না". The English means "*unlike* a general processor". মতো ("like") may reverse it.
4. Bring the corrections back, and they will be applied to `backend/src/services/ai/demoPackBengali.ts`. Then run `npm test` again.

| Reviewer (role, not name) | Date | Items OK | Items changed | Result |
|---|---|---|---|---|
| | | | | |

## D. Phone: Bangla audio and mobile layout

**Prepare:**
- Laptop and phone on the same Wi-Fi.
- Run `npm run dev`, then open `http://<laptop IP>:5173` on the phone (see README → "Open it on your phone").
- On Android, check that a Bangla voice is installed: Settings → search "Text-to-speech" → Google speech engine → Install voice data → **Bengali (India)** or **Bangla (Bangladesh)**.

| # | Step | Expected | Result |
|---|---|---|---|
| D1 | Log in as the demo account. Tap **Try a sample chapter in Bangla**, then Generate | Bridge and Quiz appear with a "Bengali" banner | |
| D2 | Audio: Bridge → **Listen in Bengali** on paragraph 1 | A Bangla voice reads the Bangla text (not English letter-by-letter, not silence) | |
| D3 | If D2 was silent or wrong: is a message shown? | "No Bengali voice on this device…" notice | |
| D4 | Layout: Bridge on a narrow screen | Original and simple version stack vertically; nothing cut off; no sideways scrolling | |
| D5 | Tap an underlined term | Its meaning appears below; easy to tap with a finger | |
| D6 | Take the before/after check | Radio buttons are easy to tap; the score is shown after submitting | |
| D7 | Phone model, browser and Android version | (write it down) | |

## E. Screen reader (NVDA on Windows)

**Prepare:**
- Install NVDA (free) from nvaccess.org and start it with **Ctrl + Alt + N**.
- The **NVDA key** is Insert. **NVDA + Q** quits.
- Use Chrome or Edge, with the app open at the Bridge for the sample.

| # | Step | Expected | Result |
|---|---|---|---|
| E1 | Press **Tab** from the top of the page | The first thing announced is "Skip to main content" | |
| E2 | Tab to an underlined term in the Bridge | Announced as a button, e.g. "clock frequency, button, collapsed" | |
| E3 | Press **Enter** on it | "expanded", then the meaning is read out | |
| E4 | Arrow down through a Bridge paragraph (browse mode) | The English original is read with an English voice. Note what happens to the Bangla text: it needs a Bangla voice on Windows, which many PCs lack | |
| E5 | Before/after check: Tab into a question, use **arrow keys** | Moves between the 4 options; each is read with "radio button, 1 of 4" | |
| E6 | Submit the check | Focus moves to the result and it is read out | |
| E7 | Quiz in the studio: same as E5 | Same as E5 | |

Write any problem in the Result column, with what NVDA said. We fix it and add a line here.
