# LearnBridge: Hackathon Demo Script (about 5 minutes)

## Before the demo (10 minutes earlier)

1. Stop any running dev server, then build and start the production version:
   ```powershell
   npm run build
   ```
   ```powershell
   npm start
   ```
2. Open http://localhost:4000/api/health and check `"aiMode":"live"`. If it says `demo`, the demo still works with the prepared Microcontrollers pack. Just say "demo mode" when the banner appears.
3. Log in once as `demo@learnbridge.test` / `learnbridge-demo-2026`, then log out.
4. **Phone (optional, impressive):** connect it to the same Wi-Fi and open `http://<laptop-IPv4>:4000`, using the address from `ipconfig`.
5. Have `samples/photosynthesis.pdf` ready in a file explorer window.
6. Turn the laptop volume up for the audio.

## The story (say this)

> "Many students struggle not because the ideas are hard, but because the **language** is hard: dense English, technical words, long chapters. And everyone learns differently. LearnBridge lets a student upload any material and choose **exactly** how they want it explained, and it generates **only** that."

## Live walkthrough

| # | Do | Say |
|---|---|---|
| 1 | Open the landing page and scroll a little | "A friendly, accessible learning space. This is Pip, our mascot." |
| 2 | **Log in** as the demo student | "Asha is a student. Here's her dashboard: streak, XP, and her learning path." |
| 3 | Click **Learn** → **Use sample text** → **Continue** | "She adds a chapter on microcontrollers. Look at how dense this textbook English is." Open *Preview the extracted text*. |
| 4 | Select **Simple Explanation, Notes, Vocabulary** | "She picks only three formats. Not audio, not a quiz. Only what she wants." |
| 5 | Click **Generate My Learning Experience** | "The backend calls the AI once per selected format, and only those." (about 5–15 s) |
| 6 | In the Studio, point at the 3 sections | "Exactly three sections. Nothing she didn't ask for." |
| 7 | Show the Simple Explanation steps and key terms | "Plain language, step by step, technical terms explained, and nothing invented beyond the source." |
| 8 | In Vocabulary, press 🔊 on a word | "Pronunciation support for students learning in a second language." |
| 9 | Click **Mark as completed** on a section | Pop-up: **+10 XP · First Lesson**. "XP only for genuine learning, decided by the server, once per activity." |
| 10 | Go to **Dashboard** / **Progress** | "Her streak, XP, weekly activity and badges update. And missing a day never shames her." |

### Bonus (if time allows)

- **Upload `photosynthesis.pdf`** → choose **Quiz + Audio** → take the quiz (instant feedback and explanations) → press **Play** on the audio, change the speed.
- **Translation:** choose Translation → Hindi.
- **Accessibility:** Profile → turn on *Larger text* and *High contrast*. Navigate with **Tab** to show the focus rings.
- **Phone:** show the same account on the phone, with the bottom tab bar.

## Questions judges may ask

- **"Does it really only generate what's selected?"** Yes. The server receives the list of formats and calls only those generators (`backend/src/services/ai/index.ts`). Unselected formats are never requested.
- **"What if the AI makes things up?"** The prompt tells the model to stay faithful to the source and to label extra examples. Every answer is validated against a schema before it's shown.
- **"Can students cheat XP?"** No. The browser reports *answers*, not scores. The server grades them, and the database refuses duplicate rewards.
- **"Privacy?"** Files are discarded after text extraction. Students can delete materials or their whole account. Keys stay on the server. Only synthetic demo data is used.
- **"Offline or no key?"** Demo mode still works, and it's clearly labelled.
- **"Accessibility?"** Keyboard navigation, screen-reader labels, AA contrast, larger-text, high-contrast and reduced-motion modes, and audio with transcripts.

## If something goes wrong

| Problem | Recovery |
|---|---|
| A section says "AI is very busy" | Press **Try again** on that section. The others are already there |
| No internet | The Microcontrollers sample still works in demo mode |
| The phone won't connect | Skip it, or use a phone hotspot (see README → "Open it on your phone") |
