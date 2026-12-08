# Recording the demo video

The video follows [DEMO_SCRIPT.md](DEMO_SCRIPT.md) (3 minutes). This guide covers preparing, recording, captioning and uploading it with free tools on Windows 11.

**This is an accessibility competition, so the video itself must be accessible:**
- **captions** for viewers who are deaf or hard of hearing;
- **narration that says what's happening on screen** for viewers who are blind (the script already does this; don't just say "click here").

---

## 1. Prepare (the day before)

- [ ] **Bangla review done** (TESTING.md, section C), so the corrected text is what judges see.
- [ ] **Trial done**, if possible (TRIAL_KIT.md). The evidence slide at 2:15 has two versions; say only the true one.
- [ ] **Make the evidence slide.** One simple slide (PowerPoint, Google Slides or Canva) with:
  - the real numbers from `npm run evidence:trial`, learner by learner;
  - one line of limits: "N learners, same questions twice, no comparison group".
  Large text, dark on light.
- [ ] **Rehearse 3 times with a timer.** The tightest part is 0:40–1:00 (answering 3 questions). Know which answers you'll click.

## 2. Set up the screen (just before recording)

- [ ] Record from the **public link** (wake it first: open it 2 minutes before) or run locally with `FORCE_DEMO_MODE="true"`. Demo mode means nothing can fail because of the AI quota.
- [ ] Run `npm run preflight` (if local), or `npm run smoke -- <link>` (if online).
- [ ] **Use a fresh pack.** Each pack's before/after check works only once, so generate a new one for every take. Do one complete practice run first.
- [ ] Browser: one window, **zoom 125%** (Ctrl and +) so text is readable in the video, and hide the bookmarks bar (Ctrl+Shift+B). Close other tabs.
- [ ] Windows: turn on **Do not disturb** (click the clock → bell icon) so no notifications pop up.
- [ ] Screen resolution 1920×1080 if possible.
- [ ] Microphone: a phone headset beats the laptop mic. Record 10 seconds and listen back. Use a quiet room.

## 3. Record

**Clipchamp** (built into Windows 11, free) can record the screen with your voice and edit it in the same place:
1. Open Clipchamp → **Create a new video** → **Record & create** → **Screen and camera** (or **Screen** only).
2. Choose the browser window and your microphone, then record.
3. Mistakes are fine: pause, then repeat the sentence. You'll cut the bad part out afterwards.

Alternatives: **OBS Studio** (free, more control), or **Xbox Game Bar** (press Win+Alt+R; it records one app window only).

## 4. Edit

- Cut the mistakes and long pauses. **Keep it under 3:00.**
- Insert the evidence slide at 2:15–2:35.
- Optional: zoom in (Clipchamp: crop/zoom) on the Bridge row when you tap a term, so the Bangla meaning is readable.
- Export at **1080p**.

## 5. Captions

**Option A: YouTube (recommended)**
1. Upload to YouTube as **Unlisted** (anyone with the link can watch; it isn't searchable).
2. YouTube Studio → **Subtitles** → your video → **Add language: English** → **Add** → **Upload file** → **Without timing**, and upload the transcript below as a `.txt` file.
   - YouTube times it automatically to your voice.
   - If you changed words while recording, edit the transcript first so it matches what you actually said.
3. Watch it once with captions (CC) on and fix any line that's wrong.

**Option B: Clipchamp:** Captions → **Turn on auto captions**. Then read through them and fix mistakes, especially "EduBridge", "Bangla" and "Flesch".

## 6. Transcript (also useful as a written version for judges)

Edit it to match what you actually say. The 2:15 part has two versions: keep the true one.

```
Meet Asha. She's an illustrative student, but a very common one. She studied in Bangla until class 12, and now her electronics course is entirely in English. She can understand the ideas. What stops her is sentences like this one.

She adds her chapter: a PDF, a photo of the page, or pasted text. She chooses the language she understands best, and the Bridge. We're in offline demo mode, so this is a prepared pack. With an AI key, any chapter works the same way.

First, a quick check on the original English, the way she'd normally have to study it. The answers stay hidden, and so does the pack until she has answered, so the second try is fair.

This chapter scores 16 on the Flesch reading-ease scale: university level. The simple Bangla version halves the sentence length and has no very long sentences.

Every English paragraph has a simple Bangla version beside it. The hard English words stay. She taps one and sees what it means in Bangla, because her exam is in English and she still needs these words. It works with the keyboard too, and it's built for screen readers.

Then the same three questions again. Here you see how the check works. We tell learners plainly that repeating questions can raise a score by itself.

[WITH A TRIAL] We tried this with N learners from Bangla-medium schools. Their average went from X to Y out of 3. It's a small, informal trial, not proof.
[WITHOUT A TRIAL] We haven't run a learner trial yet. The app records anonymous before/after scores so the next step can measure it properly.

What makes EduBridge different: it doesn't replace English, it bridges to it. Explanations come in your language, the exam's words are kept, simplicity is checked automatically, and the learner's original text is never changed by the AI.

EduBridge: your textbook is in English, and your understanding doesn't have to wait.
```

## 7. Finish

- [ ] Paste the YouTube link into SUBMISSION.md, line 15 (`Demo video: ⚠️ TODO`).
- [ ] Open the link in a private browser window to make sure it plays without signing in.
- [ ] Run `npm run submission-check`.
