# EduBridge: 3-minute demo script

**Goal:** a judge understands **who** the learner is, **what blocks them**, and **what changes** within 3 minutes.
Spend almost no time on the technology stack.

---

## Before recording (about 15 minutes earlier)

1. **Use demo mode for the recording.** It's reliable without Wi-Fi and doesn't spend your small free AI quota.
   In `backend/.env`, put `#` in front of the `GEMINI_API_KEY` line and save.
   The app will show a "Demo mode" banner. That's fine: you'll say so out loud (honesty is part of the pitch).
2. Stop any running dev server, then run from the project root:
   ```powershell
   npm run build
   ```
   ```powershell
   npm start
   ```
   Open http://localhost:4000 in a clean browser window, zoomed to 125% so text is readable on video.
3. Log in as `demo@edubridge.test` / `edubridge-demo-2026`.
4. **The before/after check can be taken only once per pack.** For every rehearsal, generate a **new** pack (step 2 below).
5. **For audio, use a device with a Bangla voice** (most Android phones). If your laptop has none, skip "Listen" or show it on the phone.
6. Have your **evidence slide** ready: the real output of `npm run evidence` from your learner trial.
   If you have no trial results, use the "no trial yet" version of that line (see 2:15).

---

## The script

| Time | Do | Say (in your own words) |
|---|---|---|
| **0:00–0:20** | Landing page. Point at the English sentence in the example card. | "Meet Asha. She's an illustrative student, but a very common one. She studied in Bangla until class 12, and now her electronics course is entirely in English. She can understand the ideas. What stops her is sentences like this one." |
| **0:20–0:40** | On Home, click **Try a sample chapter in Bangla**. On the next page, point at the ticked choices: **Explain it in: Bengali**, **Bridge** and **Quiz**. Generate. | "She adds her chapter: a PDF, a photo of the page, or pasted text. She chooses the language she understands best, and the Bridge." *(Point at the banner:)* "We're in offline demo mode, so this is a prepared pack. With an AI key, any chapter works the same way." |
| **0:40–1:00** | Step 1 card: scroll the original English, answer the 3 questions, **Save my answers**. | "First, a quick check on the original English, the way she'd normally have to study it. The answers stay hidden, and so does the pack until she has answered, so the second try is fair." |
| **1:00–1:15** | Open the **Reading load** panel. | "This chapter scores 16 on the Flesch reading-ease scale: university level. The simple Bangla version halves the sentence length and has no very long sentences." |
| **1:15–1:50** | Bridge row 2: tap **clock frequency** (the meaning appears). Press **Tab** to the next term and **Enter**. Optionally **Listen in Bengali**. Untick **Show the English original**, then tick it again. | "Every English paragraph has a simple Bangla version beside it. The hard English words stay. She taps one and sees what it means in Bangla, because her exam is in English and she still needs these words. It works with the keyboard too, and it's built for screen readers." |
| **1:50–2:15** | Scroll up: **I've studied. Check me again** → answer → see **Before → After**. Point at the honest note. | "Then the same three questions again. Here you see how the check works. We tell learners plainly that repeating questions can raise a score by itself." |
| **2:15–2:35** | **Evidence slide** (real numbers from `npm run evidence:trial`, see TRIAL_KIT.md). | With a trial: "We tried this with *N* learners from Bangla-medium schools. Their average went from *X%* to *Y%*. It's a small, informal trial, not proof." Without one: "We haven't run a learner trial yet. The app records anonymous before/after scores so the next step can measure it properly." |
| **2:35–2:55** | Quick cuts: a Bangla quiz question with English terms in brackets → the vocabulary card (English word, Bangla meaning) → Profile → Accessibility (large text, high contrast). | "What makes EduBridge different: it doesn't replace English, it bridges to it. Explanations come in your language, the exam's words are kept, simplicity is checked automatically, and the learner's original text is never changed by the AI." |
| **2:55–3:00** | Back to the Bridge. | "EduBridge: your textbook is in English, and your understanding doesn't have to wait." |

---

## If something goes wrong

| Problem | Recovery |
|---|---|
| "You've already taken the 'before' check" | Generate a new pack (same steps). Each pack's check is one-time on purpose |
| No Bangla voice on the laptop | Skip "Listen", or show it on a phone connected to the same Wi-Fi (see README) |
| A live AI run says "today's free limit was reached" | Switch to demo mode (comment out the key, save, wait a second) |
| The page looks cramped on video | Zoom the browser to 125% and hide the bookmarks bar |

## Questions judges may ask

- **"Isn't this just translation?"** No. Translation keeps the dense sentences and drops the English terms. The Bridge simplifies each paragraph,
  keeps the English terms in brackets, and keeps the original visible, so the learner builds English skill instead of avoiding it.
- **"What if the AI makes things up?"** The learner's original text never passes through the AI's answer: the AI returns explanations by paragraph number only.
  Highlighted terms must exist in the paragraph. Copied or overlong sentences trigger a rewrite. We still don't fact-check, and we say so.
- **"Does it work without internet?"** The built-in sample does, fully. New material needs the AI (see SUBMISSION.md → Limitations).
- **"How do you know it helps?"** The before/after check and the reading-load measures. Our evidence and its limits are in SUBMISSION.md, section 5.
- **"Privacy?"** Files are discarded after the text is extracted. Learners can delete everything. The evidence report is anonymous.
  On Gemini's free tier, Google may use requests, so we advise against uploading private documents.
