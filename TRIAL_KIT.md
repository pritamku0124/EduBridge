# Learner trial kit

Everything needed to run a small, honest trial of EduBridge with 3–5 students. It takes about 25 minutes per student.

**The question the trial answers:** does a Bangla-medium student understand an English textbook chapter better after studying it with the Bridge?

---

## 1. Before the day

### Permission (do this first)
- **Ask the teacher or school** (or the tuition centre) for permission. Show them this kit.
- **Students under 18 need a parent's or guardian's consent** as well as their own. Use the note in section 6.
- **Taking part is voluntary.** A student can stop at any time without giving a reason, and nothing happens to them.
- **No personal data is collected.** Students use numbered accounts. Don't write their names on anything that goes into the results.

This kit is practical guidance, not legal or ethics advice. If the school has its own rules for research with students, follow those.

### Who to invite
- 3–5 students whose **first language is Bangla** and who find English textbooks hard. Classes 8–12 are a good fit.
- **They should not already know about microcontrollers.** Ask "Have you studied microcontrollers before?" If someone has, they can still try it, but mark them in the sheet.
- Ask for 5, because someone usually can't come.

### Set up the app (the day before)
Run each command from `D:\project\EduBridge`.

1. **Finish the Bangla review first** (TESTING.md, section C). Students should see the corrected text.
2. In `backend/.env`, set `FORCE_DEMO_MODE="true"`.
   - Every student then gets the identical, reviewed Bangla pack.
   - No internet or AI quota is needed. Only the laptop and phones on the same Wi-Fi.
3. Run `npm run preflight`. Every line should show ✅, and the AI line should say DEMO.
4. Run `npm run trial:accounts`.
   - It prints 6 login cards (email and password). **Copy them now**: the passwords are only shown once.
   - Print or write one card per student.
5. **Practise once yourself with the spare account (Learner 06)**, start to finish, then run `npm run trial:delete` and `npm run trial:accounts` again for fresh accounts.
6. Print the **observation sheet** (section 5), one per student, and the consent notes (section 6).

### On the day, bring
- The laptop (charged), with `npm run dev` running.
- The login cards, observation sheets and signed consent notes.
- A pen.
- A phone hotspot, in case the Wi-Fi blocks phones (README → "Open it on your phone").

---

## 2. The session (about 25 minutes, one student at a time)

**Your rules as the facilitator:**
- **Don't explain the content** and don't help with answers. You're testing the app, not your teaching.
- **Stay neutral.** Say "Take your time" and "Do what feels natural", not "Good!" or "Are you sure?".
- **Watch and write** what they do and where they get stuck.
- If they ask about the app ("What does this button do?"), you may answer. If they ask about microcontrollers, say "Do whatever you would do if you were alone."

| Time | What happens | What you say (in Bangla) |
|---|---|---|
| 0–2 min | Welcome. Check consent is signed. Learner number on the sheet. | "This is a test of an app, not of you. There are no marks. You can stop any time." |
| 2–3 min | Log in with the card. On Home, tap **Try a sample chapter in Bangla**, then **Generate**. | "Please log in with this card." |
| 3–9 min | **Step 1:** they read the English text and answer 3 questions. The rest of the pack stays hidden. | "Read the English text, then answer. If you don't know an answer, guess. That's fine." |
| 9–10 min | **Rating 1** (on paper, section 5) | "How well do you understand this chapter right now, from 1 to 5?" |
| 10–18 min | **Step 2:** they study the Bridge for about 8 minutes. They can tap terms, listen, or switch the English on and off. | "Study this however you like. Tell me when you feel ready." |
| 18–21 min | **Step 3:** "I've studied. Check me again", then the same 3 questions. | "Now answer the questions again." |
| 21–22 min | **Rating 2** (on paper) | "And now, from 1 to 5?" |
| 22–25 min | **3 questions** (section 4). Ask permission for a quote. | |

**Write down while they study:**
- which terms they tap;
- whether they hide the English;
- whether they use Listen;
- how long they study;
- anywhere they look confused.

---

## 3. Afterwards

1. Run `npm run evidence:trial`. It prints only the trial accounts' results:
   - each learner's before and after (anonymous letters);
   - averages;
   - the honest limits.
2. Add the confidence ratings from your paper sheets: the average of Rating 1 and the average of Rating 2.
3. **Put the real results in SUBMISSION.md, section 5, whatever they are.** A template is below.
   - Mixed or small results, reported honestly, are worth far more to judges than a perfect claim.
   - Never leave out a learner because their result was bad.
4. Keep the paper sheets until the competition ends.
5. **Delete the data afterwards:** `npm run trial:delete` (once results are reported, or at the latest when the competition ends).
6. Set `FORCE_DEMO_MODE` back as you need it.

**Template for SUBMISSION.md, section 5 (fill in only what really happened):**
> In a small informal trial on [date], [N] Bangla-medium students in class [X–Y] studied the sample chapter with the Bengali Bridge.
> Before studying, from the English text alone, they answered on average [a] of 3 questions correctly; after studying, [b] of 3.
> [n1] improved, [n2] stayed the same, [n3] scored lower.
> Their own understanding rating (1–5) went from [r1] to [r2] on average.
> [One or two quotes, with permission.]
> Limits: same questions twice (practice effect), [N] volunteers, no comparison group, prepared (not live) content.

---

## 4. The 3 questions after the session

1. "What was the hardest part of the English text for you?"
2. "Which part of the app helped most, and which didn't help?"
3. "Would you use this for your real textbooks? Why or why not?"

Then ask: "May I quote what you said, without your name?" Write down the exact words, and tick **Yes** only if they agree.

---

## 5. Observation sheet (one per student; no names)

```
Learner number: ____   Class: ____   First language: ____________
Studied microcontrollers before?  Yes ☐  No ☐
Consent: student ☐   parent/guardian ☐ (if under 18)

Rating 1 (after reading the English, before studying)   1 ☐ 2 ☐ 3 ☐ 4 ☐ 5 ☐
Rating 2 (after studying with the Bridge)                1 ☐ 2 ☐ 3 ☐ 4 ☐ 5 ☐
  (1 = I don't understand at all, 5 = I understand it well)

Time spent studying (step 2): ____ min
Terms tapped: ___________________________________________
Hid the English original?  Yes ☐  No ☐      Used Listen?  Yes ☐  No ☐
Where they got stuck or confused: _______________________________
_____________________________________________________________

Q1 hardest part: ______________________________________________
Q2 helped most / didn't help: ___________________________________
Q3 would use it? ______________________________________________
Quote: "________________________________________________________"
May we quote this (no name)?  Yes ☐  No ☐
```

---

## 6. Consent notes

### For the student (English)
> We are testing EduBridge, an app that explains English textbook chapters in Bangla. We'd like you to read a short chapter, answer 3 questions, study it with the app, and answer again. It takes about 25 minutes.
> - This is a test of the **app**, not of you. There are no marks, and your teacher won't see your answers.
> - You use a numbered account. We don't record your name.
> - You can stop at any time, without giving a reason.
> - We will report the scores without names, and delete them after the competition.
>
> I agree to take part: ☐ Yes   Learner number: ____

### For the student (Bangla) ⚠️ DRAFT: ask your Bangla reviewer to check it before printing
> আমরা EduBridge নামে একটি অ্যাপ পরীক্ষা করছি। অ্যাপটি ইংরেজি পাঠ্যবইয়ের অধ্যায় বাংলায় বুঝিয়ে দেয়। তুমি একটি ছোট অধ্যায় পড়বে, ৩টি প্রশ্নের উত্তর দেবে, অ্যাপ দিয়ে পড়বে, তারপর আবার উত্তর দেবে। সময় লাগবে প্রায় ২৫ মিনিট।
> - এটি **অ্যাপের** পরীক্ষা, তোমার নয়। কোনো নম্বর নেই, আর তোমার শিক্ষক তোমার উত্তর দেখবেন না।
> - তুমি একটি নম্বর দেওয়া অ্যাকাউন্ট ব্যবহার করবে। আমরা তোমার নাম লিখব না।
> - তুমি যেকোনো সময় থামতে পারো, কোনো কারণ বলতে হবে না।
> - আমরা নাম ছাড়া ফলাফল জানাব, আর প্রতিযোগিতা শেষ হলে মুছে ফেলব।
>
> আমি অংশ নিতে রাজি: ☐ হ্যাঁ   শিক্ষার্থী নম্বর: ____

### For a parent or guardian (students under 18)
> Your child is invited to try EduBridge, a student-made app that explains English textbook chapters in Bangla. It is for a student competition (AccessED).
> Your child will read a short chapter about microcontrollers and answer 3 questions before and after using the app (about 25 minutes, at [place], supervised by [your role]).
> No names or personal details are recorded; your child uses a numbered account. Results are reported only as anonymous scores, and deleted after the competition.
> Taking part is voluntary, and your child can stop at any time.
>
> I agree that my child may take part.   Signature: ____________   Date: ________
