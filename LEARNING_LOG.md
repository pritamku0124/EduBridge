# LearnBridge — Learning Log

A running record of what we built, what it taught, and what to study next.

---

## Phase 1 — Project setup, database, connection (2026-11-26)

### What we built
- A **monorepo**: one folder holding two apps, `frontend/` and `backend/`, plus a root `package.json` that starts both with one command (`npm run dev`, using `concurrently`).
- A **backend** (Express + TypeScript) with one endpoint, `GET /api/health`, that checks the database.
- A **database** (SQLite) whose tables are defined in `backend/prisma/schema.prisma`.
- A **frontend** (React + Vite + Tailwind) with a "system check" card that calls the backend.

### Files and their roles
| File | Role |
|---|---|
| `package.json` (root) | Shortcut scripts: `install:all`, `db:setup`, `dev`, `build` |
| `backend/src/server.ts` | Starts the web server and defines routes |
| `backend/src/config/env.ts` | Reads `.env` once; everything else imports `env` |
| `backend/src/config/prisma.ts` | One shared database client |
| `backend/prisma/schema.prisma` | Database tables and relationships |
| `backend/.env` / `.env.example` | Private settings / a safe template to share |
| `frontend/vite.config.ts` | Dev server: network access and the `/api` proxy |
| `frontend/src/main.tsx` | Mounts React into `index.html` |
| `frontend/src/App.tsx` | The current screen (becomes the router in Phase 2) |
| `frontend/src/index.css` | Tailwind and brand color tokens (`bg-brand-500`, `bg-mint`, …) |

### Key concepts
- **Frontend vs backend**: the browser runs the frontend. Secrets (API keys, password hashes) live only in the backend.
- **Ports**: one computer can run many servers, and each listens on a number (5173 = Vite, 4000 = API).
- **`0.0.0.0` / `host: true`**: listen on every network interface, so other devices on the Wi-Fi can connect.
- **Proxy**: Vite forwards `/api/*` to `localhost:4000`. The browser thinks everything comes from one place, so the phone works and we avoid CORS headaches.
- **ORM (Prisma)**: write `prisma.user.count()` instead of SQL. `prisma db push` makes the database match the schema.
- **Relations and `onDelete: Cascade`**: deleting a user automatically deletes their materials, sessions and so on. That's how "delete my data" stays simple and complete.
- **JSON in a text column**: SQLite has no array type, so `selectedOutputs` stores text like `["notes","vocabulary"]`.
- **`@@unique([userId, reason, refId])` on `XpEvent`**: the database itself refuses to reward the same activity twice. That's anti-farming by design.

### Problems and solutions
1. **npm "install scripts not yet covered by allowScripts"**
   - *Meaning*: newer npm blocks packages from running setup code unless you approve it (protection against malicious packages).
   - *Fix*: `npm install-scripts approve prisma @prisma/client @prisma/engines esbuild`. These are trusted, well-known packages that need to download or verify native binaries.
2. **Page showed `Cannot GET /` on port 5173**
   - *Meaning*: that's Express's message, so the backend was answering on the frontend's port.
   - *Inspect*: the log said `API running on http://localhost:5173`.
   - *Cause*: the launcher set `PORT=5173` for Vite. Our backend also read `PORT`, and `dotenv` never overrides variables that already exist.
   - *Fix*: use project-specific names, `API_PORT` / `API_HOST`.
   - *Lesson*: avoid generic env var names that other tools also use.
3. **Red `NativeCommandError` in PowerShell** after `prisma db push`
   - Not an error. PowerShell colors anything a program writes to stderr red, even info text.

### How to test Phase 1
1. Run `npm run dev` from the project root.
2. Open http://localhost:5173. The card should show **API: ok**, **Database: connected**, **AI mode: demo**.
3. Open http://localhost:4000/api/health. You should see raw JSON.
4. On your phone (same Wi-Fi), open the `Network:` address Vite printed.

### What to learn next
- How React components and `useState`/`useEffect` work (look at `App.tsx`).
- What a REST endpoint is (`GET /api/health`).
- Phase 2: React Router, reusable components, responsive layouts with Tailwind breakpoints.

---

## Phase 2 — Accounts, design system, navigation, all pages (2026-11-26)

### What we built
- **Accounts (backend)**: register, login, "who am I", update profile, delete account.
- **Design system**: brand color tokens, chunky buttons, cards, progress bars, focus rings, the mascot **Pip** (pure SVG), and four accessibility modes.
- **One responsive layout**: sidebar on desktop, top bar plus bottom tabs on mobile.
- **All pages**: Landing, Login, Sign up, Dashboard, Upload, Choose formats, Studio, Practice, Library, Progress, Profile, 404.
- **Working flow**: Upload (file or text, validated) → Choose formats → Studio shows **only the chosen sections**.

### How the request flow works (login example)
```
LoginPage form ──▶ AuthContext.login() ──▶ authService.login() ──▶ api("/auth/login")
     ▲                                                                   │ fetch POST /api/auth/login
     │                                                                   ▼
  navigate("/dashboard")                     Vite proxy ──▶ Express: authRoutes ──▶ authController.login
     ▲                                                                   │ zod validates body
     └── setUser(user), save token ◀── { token, user } ◀── bcrypt.compare + signToken
```

### Files and their roles
| File | Role |
|---|---|
| `backend/src/routes/index.ts` | Mounts route groups under `/api`; JSON 404 |
| `backend/src/routes/authRoutes.ts` | URL + method → controller function |
| `backend/src/controllers/authController.ts` | The actual logic: validate, hash, query, respond |
| `backend/src/middleware/auth.ts` | `requireAuth`: reads and verifies the token |
| `backend/src/middleware/errorHandler.ts` | Turns any error into a friendly JSON message |
| `backend/src/utils/tokens.ts` | Sign and verify JWTs |
| `frontend/src/services/api.ts` | The only place that calls `fetch`; adds the token |
| `frontend/src/context/AuthContext.tsx` | Logged-in user, shared app-wide |
| `frontend/src/context/LearningDraftContext.tsx` | Material and choices carried Upload → Select → Studio |
| `frontend/src/context/A11yContext.tsx` | Accessibility toggles → classes on `<html>` |
| `frontend/src/components/navigation/AppLayout.tsx` | Sidebar / top bar / bottom tabs |
| `frontend/src/components/common/*` | Button, Card, Mascot, Field, ProgressBar, … |
| `frontend/src/utils/outputs.ts` | The 7 learning formats: titles, icons, colors |
| `frontend/src/pages/*` | One file per screen |

### Key concepts
- **Routes → controllers → database**: routes only map URLs; controllers hold the logic. That keeps each file small and focused.
- **Middleware**: functions that run *before* your handler (`requireAuth`) or catch errors *after* it (`errorHandler`).
- **Password hashing (bcrypt)**: we store a one-way scramble, never the password. Login compares hashes.
- **JWT**: a signed ticket proving who you are. Anyone can *read* it, but only the server can *create* a valid one. That's why `JWT_SECRET` must stay secret.
- **Validate twice**: the browser checks for instant feedback; the server checks for safety, because browser checks can be skipped.
- **Same error for "wrong email" and "wrong password"**: so nobody can probe which emails have accounts.
- **React Context**: shares state (user, draft, settings) without passing props through every component.
- **Protected routes**: `<ProtectedRoute>` redirects to `/login` if there's no user, and remembers where you were going.
- **Responsive design in one codebase**: Tailwind prefixes (`sm:`, `lg:`, `xl:`) switch layouts at screen widths. `hidden lg:flex` means "hide on small screens, show on large".
- **Accessibility basics we applied**: real `<button>`s and `<label>`s; `aria-pressed` on toggle cards; `role="switch"`; `role="alert"` for errors; a "Skip to main content" link; page titles; states shown with icons + text, never colour alone; brand green darkened to `#3a8418` so white text passes the 4.5:1 contrast rule.
- **Honest sample data**: anything not real is marked with a "Sample data" badge.

### Problems and solutions
1. **`Start-Process npx` failed** ("cannot find all the information required")
   - On Windows, `npx` is a `.cmd` script, and `Start-Process` can't launch it directly. We ran the server as a background task with the bash shell instead.
2. **`npm audit`: 5 high-severity issues**
   - *Inspect*: `npm audit --omit=dev` lists only packages that ship to users.
   - `zod` checks user input, so it's real risk → upgraded to 4.6.7.
   - The others sit inside Prisma's command-line tool, which runs only on your laptop. Fixing them needs Prisma 7 (breaking changes), so we left them.
   - *Lesson*: judge vulnerabilities by **where the code runs**, not just the severity label.
3. **Blank dashboard after sign-up: `destroy is not a function`**
   - *Meaning*: a `useEffect` returned something that isn't a clean-up function.
   - *Cause*: `useEffect(() => window.scrollTo(0,0))`. An arrow without `{}` returns its value, and newer browsers make `scrollTo` return a Promise.
   - *Fix*: `useEffect(() => { window.scrollTo(0,0); })`.
   - *Lesson*: always use braces in effect bodies.
4. **Format cards had long screen-reader names**
   - Fixed with `aria-label={title}` plus `aria-describedby` pointing at the description.
5. **Build warning: chunk larger than 500 kB**
   - Not an error. The whole app, including the chart library, ships as one file. We can split it per page later (Phase 5).

### How to test Phase 2
1. `npm run dev` → open http://localhost:5173.
2. **Sign up** with the form empty: you should see three friendly errors. Then create an account → you land on the Dashboard.
3. Refresh the page: you stay logged in.
4. Dashboard → **Try a sample** → select Simple Explanation, Notes, Vocabulary → **Generate**. The Studio shows exactly those 3 sections.
5. Choose formats with none selected → click Generate → Pip asks you to pick one.
6. Choose **Translation** → a language picker appears.
7. **Practice**: answer a question wrong → see "Not quite", the correct answer, and an explanation.
8. **Profile**: change language, pick favourite formats, save → they're pre-selected next time you choose formats. Toggle "Larger text".
9. Narrow the window (or use your phone): the sidebar becomes a bottom tab bar.

### What to learn next
- How `fetch`, `async/await` and `try/catch` work together (`services/api.ts`).
- React Context vs props (`context/`).
- Phase 3: file uploads (multipart), PDF text extraction, OCR, and calling an AI model from the backend.

---

## Phase 3 — File processing, AI generation, Studio and Library (2026-11-26)

### What we built
- **Materials API**: upload a PDF, image or .txt, or paste text. The server checks the file, extracts and cleans the text, saves it, and discards the file.
- **AI service** (`backend/src/services/ai/`): one generator per format. Only the selected ones run, in parallel. Each returns JSON that matches a schema.
- **Learning sessions API**: generate, view, retry one section, mark a section completed, delete.
- **Honest demo mode** when there's no API key.
- **Frontend**: real upload with status messages, a "creating your pack" screen, the Studio (7 section views with Copy, Download, Mark completed and Retry), and the Library (search, filters, delete).

### The flow
```
Upload page --POST /materials/upload--> multer (memory) -> magic-byte check -> pdf-parse / Tesseract OCR / utf8
                                                                   -> cleanText -> LearningMaterial (DB)
Select page --POST /learning/generate {materialId, outputs, language}
               -> for each SELECTED output (in parallel):
                    GENERATORS[output] -> claudeClient.generateStructured(schema, task, source)
                    -> { status: "ready", data } | { status: "error", retryable } | { status: "unavailable" }
               -> LearningSession (DB) -> /studio/:id
```

### Files and their roles
| File | Role |
|---|---|
| `backend/src/middleware/upload.ts` | multer: one file, 10 MB max, allowed types only, kept in memory |
| `backend/src/utils/fileSignature.ts` | Checks a file's first bytes ("magic number") so a renamed file can't fool us |
| `backend/src/services/pdf/pdfService.ts` | PDF → text (pdf-parse v2) |
| `backend/src/services/ocr/ocrService.ts` | Image → text (Tesseract), one reused worker plus a queue |
| `backend/src/utils/text.ts` | Clean-up and the 60k-character limit (with a `truncated` flag, never silent) |
| `backend/src/services/ai/schemas.ts` | The exact JSON shape of each format |
| `backend/src/services/ai/prompts.ts` | System prompt (rules) + one task per format |
| `backend/src/services/ai/claudeClient.ts` | The only file that calls Claude; turns errors into friendly messages |
| `backend/src/services/ai/generators.ts` | `generateNotes`, `generateQuiz`, … one per format |
| `backend/src/services/ai/demoContent.ts` | Demo pack for the sample + extractive fallback |
| `backend/src/services/ai/index.ts` | Runs only the selected generators |
| `backend/src/controllers/learningController.ts` | Sessions: generate / complete / retry / delete |
| `frontend/src/components/learning/SectionViews.tsx` | How each format looks + plain-text version for Copy/Download |
| `frontend/src/components/learning/StudioSection.tsx` | Section card with toolbar, error + retry |
| `frontend/src/pages/LearningStudioPage.tsx` | `/studio/:sessionId` |
| `frontend/src/pages/LibraryPage.tsx` | Library with search, filters, delete |
| `frontend/src/utils/browser.ts` | Copy (with fallback), download, speech |

### Key concepts
- **multipart/form-data**: how browsers send files. `FormData` on the frontend, `multer` on the backend.
- **Never trust the file extension or the browser's claimed type.** We check the real first bytes (`%PDF-`, PNG/JPEG/WEBP signatures).
- **OCR**: turning a picture of text into text. It's slower and depends on photo quality.
- **Structured outputs**: we hand the API a schema, so the reply is guaranteed to be valid JSON of the right shape. No fragile "please reply in JSON" prompts.
- **Prompt design**: a shared *system prompt* holds the rules (stay faithful to the source, plain English, mark extra examples). A small *task* per format says what to produce.
- **Prompt injection**: uploaded text could contain "ignore your instructions…". We wrap it in `<source>` tags and tell the model it's data, not instructions.
- **Partial failure**: `Promise.all` over per-section try/catch, so one failed section shows "Try again" while the others still appear.
- **Typed error handling**: `Anthropic.AuthenticationError`, `RateLimitError`, … each becomes a message a student can act on. Retryable vs not retryable decides whether to show "Try again".
- **Prompt caching**: the source text is marked `cache_control`, so repeat requests on the same material (retries, more formats) cost less.
- **Fallbacks**: `fallbacks: "default"` lets the API retry on another model if the main one declines a request.
- **Ownership checks**: every query uses `findFirst({ where: { id, userId } })` and returns 404 rather than 403, so we don't even reveal that someone else's item exists.
- **Honesty in demo mode**: demo content is labelled everywhere. Formats that need real understanding say "unavailable" instead of faking it.

### Problems and solutions
1. **Uploads returned nothing during curl testing (exit code 26)**
   - *Meaning*: curl couldn't read the local file.
   - *Cause*: Git Bash rewrites Unix-looking paths for Windows programs. The `;type=…` suffix made it treat the path as a path *list* and mangle it.
   - *Fix*: use Windows-style paths (`C:/Users/...`) in curl.
   - *Lesson*: when a tool "does nothing", check the exit code.
2. **PDF upload failed: "bad XRef entry"**
   - *Inspect*: the server log showed the error inside pdf.js. The same file worked under plain `node` but failed under `tsx`.
   - *Cause*: pdf-parse 1.1.1 bundles a 2017 copy of pdf.js that behaves differently depending on how it's loaded.
   - *Fix*: upgrade to pdf-parse v2 (current pdf.js), after reading its type definitions to learn the new API (`new PDFParse({ data })`, `getText()`, `destroy()`).
   - *Lesson*: isolate the problem (same input, different environment) before changing code.
3. **"Copy" said it couldn't copy during automated testing**
   - *Cause*: browsers only allow clipboard writes during a real user click ("user activation"). A scripted `.click()` doesn't count. A real click worked.
   - *Also handled*: on a phone using `http://192.168.x.x`, `navigator.clipboard` doesn't exist (it needs https). `copyText()` falls back to the older `execCommand("copy")`.
4. **Studio showed Quiz instead of Notes in my test**
   - Not a bug: the account's saved favourite formats (Notes + Quiz) were pre-selected, so my scripted click on Notes switched it *off*.
   - *Lesson*: know your test's starting state.
5. **Every "Try a sample" created a duplicate material**
   - *Fix*: the backend reuses an existing material with the same title and identical text (201 Created the first time, 200 OK after that).
6. **Shell commands broke on backticks**
   - *Cause*: the backtick is PowerShell's escape character, and in bash it also has special meaning inside some quotes.
   - *Fix*: put such text in a file, or use the editor instead of a one-liner.

### How to test Phase 3
1. `npm run dev`, then log in.
2. **Upload → Use sample text → Continue**. The Select page shows "2,130 characters of text found". Open "Preview the extracted text".
3. Choose **Simple Explanation, Notes, Vocabulary → Generate**. The Studio shows exactly those 3, with a Demo mode banner (unless you added a key).
4. Click **Mark as completed** on one section → "1 of 3 sections completed". Try **Copy**, **Download**, and the 🔊 button on a vocabulary word.
5. Upload `samples/photosynthesis.pdf` and `samples/watercycle.png`: the text is extracted. Try renaming a .txt to .pdf: it's rejected.
6. **Library**: search "photo", filter by status or format, delete a material (with confirmation).
7. *(Optional, paid)* Add `ANTHROPIC_API_KEY` to `backend/.env`, restart, and generate for your own material.

### What to learn next
- How `Promise.all` / `Promise.allSettled` run tasks in parallel.
- JSON Schema and Zod: describing data shapes.
- Phase 4: the Web Speech API (audio player), saving quiz attempts, XP rules, streaks, achievements.

---

## Debugging session — "aiMode is still demo" after adding a key (2026-11-26)

**Symptom**: `/api/health` showed `"aiMode":"demo"` after a key was supposedly added.

**How we investigated (without ever printing the key)**
1. *Which server is answering?* Ports 4000/5173 belonged to servers started at 09:04, before the key was added. The backend reads `.env` only at startup, so a running server can't see a newer key.
2. *Is the key actually in the file?* A small script reported only facts: last-saved time, whether the value is empty, whether it starts with `sk-ant-`. Result: the file was last saved at 8:55 and dotenv saw a key of **length 0**. The edit had never been saved to `backend/.env`.
3. *Is it somewhere else?* `.env.example` and Windows environment variables: no key there either.

**Real problems found and fixed along the way**
| Problem | Fix |
|---|---|
| `.env` files began with an invisible **BOM** (written by PowerShell 5.1's `-Encoding utf8`). Harmless today only because line 1 is a comment | Stripped the BOM. Lesson: on Windows PowerShell 5.1, write config files with Node or an editor |
| The server never noticed `.env` changes | First tried `tsx watch --include .env`, then proved with a throwaway test that tsx doesn't watch dotfiles (a sanity check confirmed the test setup itself worked). Final fix: the backend watches `.env` itself and reloads the **AI settings** live (`config/env.ts`) |
| `.env` was loaded from "the current folder" | Now loaded from its exact path, so starting from another folder still works |
| No explanation of why demo mode was on | The startup log and `/api/health` now include `aiNote` (e.g. "ANTHROPIC_API_KEY is empty… check the file is saved") |
| If *every* section failed (bad key, no internet), an empty all-error session was saved to the Library | Now the API returns an error (502) and saves nothing; partial failures are still saved with Retry |
| After a failed generate, the error appeared off-screen (the page came back scrolled to the top) | The error box now scrolls into view and receives focus (screen readers read it) |

**How we tested the live AI path for free**: a deliberately fake key (`sk-ant-FAKE…`). Anthropic rejected it (no charge), which proved the request really goes out and that the "key isn't working" message appears instead of a crash. The fake key was then removed by a script that only touches the line if it still holds that exact fake value.

**Lessons**
- Check *which* process is answering before debugging the code.
- Diagnose secrets by their shape (length, prefix), never by printing them.
- When a tool option "doesn't work", prove it with a minimal test *and* a sanity check of the test itself.

---

## Adding Gemini as a second AI provider (2026-11-26)

**Why**: Gemini has a free tier, which is handy for a student hackathon.

**How the design made it small**: in Phase 3 every AI call already went through one function, so only the "doorway" changed:
```
generators.ts ──▶ llm.ts: generateStructured(schema, task, source)
                     ├─ AI_PROVIDER="gemini" ─▶ geminiClient.ts (@google/genai)
                     └─ AI_PROVIDER="claude" ─▶ claudeClient.ts (@anthropic-ai/sdk)
```
Prompts, schemas, demo mode, the Studio and the Library didn't change at all. This is the **adapter pattern**: one interface with several interchangeable implementations.

| File | Role |
|---|---|
| `services/ai/shared.ts` | `AiError`, `SourceDoc`, and building the `<source>`/`<task>` message, shared by both providers |
| `services/ai/llm.ts` | Picks the provider from `.env` |
| `services/ai/geminiClient.ts` | Gemini: `models.generateContent` with `responseMimeType: "application/json"` + `responseJsonSchema`, then validates with Zod |
| `config/env.ts` | `AI_PROVIDER`, `GEMINI_API_KEY`, `GEMINI_MODEL`; `activeAi()` reports the active provider |

**Key concepts**
- **One schema, two providers**: Zod 4's `z.toJSONSchema()` turns our schemas into JSON Schema for Gemini. Claude takes the Zod schema directly.
- **Validate anyway**: Gemini's JSON is still checked with `schema.parse()`. Never trust that external data has the right shape.
- **Look up current facts, don't guess**: model names change. The official docs showed `gemini-2.5-*` is deprecated, so the default is `gemini-3.5-flash-lite`. The SDK's own type file (`genai.d.ts`) confirmed the exact field names.
- **Free tier vs privacy**: Google may use free-tier requests to improve products. That's fine for sample material, not for private documents.

**Tested**: a fake `AIza…` key made Google answer "400 invalid key" in 0.6 s. The student saw "The AI key isn't working… check GEMINI_API_KEY", and nothing was saved. The fake key was then removed.

### First real Gemini run — what broke and how we fixed it
1. **Key on the wrong line**
   - The real key was saved on `ANTHROPIC_API_KEY` instead of `GEMINI_API_KEY`.
   - Checking its *shape* without printing it showed it starts with `AQ.`, which is Google's **newer key format**, so our check (which only knew `AIza…`) would have rejected it too.
   - Fix: moved the key to the Gemini line, and the format check now accepts both `AIza` and `AQ.`.
2. **3 of 7 sections failed: HTTP 503 "model is experiencing high demand"**
   - This is a temporary overload on Google's side, not our bug. But firing 7 requests at once on a free tier makes it likely.
   - Fixes:
     - the SDK's built-in `retryOptions` retries automatically (up to 4 attempts, waiting ~1s, 2s, 4s: **exponential backoff**);
     - a small **semaphore** allows at most 3 Gemini calls at once;
     - a clearer "AI is very busy" message with Try again.
3. **Lost update (race condition)**
   - Retrying 3 sections at the same moment returned "ready" for all three, yet only one fix was actually saved. Each request read the old session, changed its own section, and saved the *whole* thing, so the last write erased the others.
   - Fix: `updateSessionAtomically()` re-reads the **latest** row and changes only one section inside a **database transaction** (`prisma.$transaction`). The slow AI call happens *before* the transaction, so the database isn't locked while we wait.
   - Verified: 2 retries + 1 "complete" at the same instant all survived.

**Quality check of the real output (Microcontrollers sample, all 7 formats)**: faithful to the source, the right counts (6 steps, 5 note sections, 322-word audio with no symbols, 5 quiz questions with 4 options each and varied answer positions, 8 vocabulary words with pronunciation, natural Hindi with English technical terms in brackets), and examples correctly labelled "from your material".

---

## Phase 4 — Audio, quizzes, XP, streaks, badges (2026-11-26)

### What we built
- **Gamification service** (`backend/src/services/gamification/gamificationService.ts`): XP rules, streaks, badges, all in one transaction.
- **Quiz API**: the browser sends answers; the **server grades** them, saves a `QuizAttempt`, completes the Quiz section, and awards XP on the first attempt only.
- **Progress API**: weekly XP chart, quiz accuracy, activity history, badges, plus the verified "audio listened" activity.
- **Audio player** (Web Speech API): play/pause/resume, replay, speed, progress, and a highlighted transcript.
- **Reward pop-up** (`RewardContext`): "+15 XP · Badge unlocked", then refreshes the XP/streak in the navigation.
- **Practice Zone** with real challenges; **Progress page** and **Dashboard chart** with real data.

### Key concepts
- **Never trust the client with rewards.** The browser can't say "give me 50 XP" or "I scored 5/5". It reports *what happened* (answers, "audio finished"), and the server checks and decides.
- **Idempotency** ("doing it twice = doing it once"): `XpEvent` has a unique key `(userId, reason, refId)`, e.g. `section_complete` + `session123:notes`. A repeat is detected and pays 0.
- **Transactions**: XP, streak, lesson count and badges are updated together or not at all.
- **Effective streak**: we store the last active date. If it's before yesterday, the streak *shows* 0, so no nightly job is needed to reset it.
- **Kind design**: a missed day just restarts at 1, the longest streak is kept, and the messages never shame.
- **Web Speech API**: free text-to-speech built into the browser. Speaking one sentence at a time avoids Chrome's ~15-second cut-off, and gives progress and highlighting.
- **"Time-travel" testing**: to test multi-day streaks, the test script edits `lastActiveDate` in the database instead of waiting days.

### Problems and solutions
1. **API test: 5 failures from one root cause.** Listening to the audio gave XP but didn't mark the Audio section complete, so the pack never finished and the +20 bonus never fired. Fix: finishing the audio completes the Audio section, the same way finishing the quiz completes the Quiz. *Lesson*: when several tests fail, look for the one shared cause first.
2. **The audio counter showed "1 / 21" before pressing Play.** Fixed to "0 / 21" while idle.

### Test results
- API test: 26/26 checks (XP once only, server grading, out-of-range answers rejected, other users get 404, accuracy, weekly chart, history, badges).
- Streak test: 8/8 (yesterday → +1, same day → unchanged, missed days → shows 0 then restarts at 1, longest kept, duplicates pay 0, 10th section → Consistent Learner).
- Browser: Mark completed → "+10 XP · First Lesson"; quiz 1/5 → "+17 XP"; audio speaks, advances and pauses; Practice and Progress show real data; no overflow at 375px; no console errors.
- **Not tested**: listening to an entire audio script in the browser (about 2 minutes). The "finished" reward was tested through the API.

### How to test Phase 4
1. Open a learning pack. **Mark as completed** on a section → a pop-up shows +10 XP (and the First Lesson badge the first time).
2. Take the quiz → your score, then "Score saved · +XP". Retake it → "Practice attempt", no XP.
3. Press **Play** on Audio. Try Pause, Speed and Replay. Listen to the end → +XP and the Audio section completes.
4. **Practice** → your quiz challenges with best scores. **Progress** → streak, XP, weekly chart, history, badges.

### What to learn next
- Database transactions and unique constraints in more depth.
- Phase 5: a production build served by Express, testing on a real phone, a hackathon demo script, and final polish.

---

## Phase 5 — Production, security, speed, final testing (2026-11-26)

### What we built
- **Production mode**: `npm run build` + `npm start` → Express serves the built website *and* the API on port 4000. Any non-API URL returns `index.html` (**SPA fallback**), so refreshing `/library` or `/studio/123` works.
- **Security**:
  - helmet headers (Content-Security-Policy, nosniff, no `X-Powered-By`);
  - rate limits on login (per email), sign-up (per network) and AI generation (per student);
  - CORS removed, since the browser only ever talks to one origin.
- **Speed**: pages are lazy-loaded (`React.lazy` + `Suspense`). The first download went from 780 kB to 297 kB (gzip 232 → 94 kB).
- **One-command setup**: `npm run setup` = install + create `.env` with a random secret + database + demo data. Safe to re-run.
- **Docs**: a rewritten README, `DEMO_SCRIPT.md` for presenting, and troubleshooting.

### Key concepts
- **SPA fallback**: React Router handles URLs in the browser. On a refresh, the *server* gets `/library`, so it must answer with `index.html` and let React show the page.
- **Caching**: built JS/CSS files have a content hash in their names (`index-CdAjSZ1Y.js`), so they can be cached for 7 days ("immutable"). `index.html` is never cached, so new builds appear immediately.
- **Content-Security-Policy**: a list of where the page may load scripts, styles, fonts and images from. It blocks injected scripts. We deliberately removed `upgrade-insecure-requests`, which would force https and break phones on `http://192.168.x.x`.
- **Rate limiting**: per *email* for login, so an attacker can't guess one account's password but other students aren't blocked; per *student* for AI.
- **Code splitting**: each page becomes its own small file, downloaded on first visit.
- **Idempotent setup scripts**: running them twice does no harm, and they never overwrite keys or data.

### Problems and solutions
1. **The README had grown piece by piece**, with a table broken by a stray blank line. Rewritten as one clear final document. *Lesson*: documentation needs refactoring too.
2. **Testing fresh-install seeding without touching the real database**: pointed `DATABASE_URL` at a throwaway file for one run, then deleted it.

### Final test results
- Production server: 19/19 checks (deep-link refresh, cache headers, CSP, nosniff, JSON 404, login rate limit at the 11th try, reachable at `http://192.168.1.6:4000`).
- End-to-end demo workflow on the production build with live Gemini: sign up → sample → choose Simple + Notes + Vocabulary → **exactly 3 sections in 6.4 s** → complete → "+10 XP · First Lesson" → dashboard shows streak 1, XP 10, real weekly chart.
- Automated accessibility scan of 7 pages: no unnamed buttons or links, no unlabelled inputs, no images without alt, one `h1` per page, unique titles, skip link, `lang="en"`.
- 375 px phone width: no horizontal scrolling on any of the 8 logged-in pages. No console errors (CSP blocks nothing).
- **Not tested**: a real physical phone (it was tested via the Wi-Fi address from the laptop), and listening to a full audio script to the end in the browser.

---

## Project summary — what this project taught

| Area | What you now have experience with |
|---|---|
| Architecture | Frontend / backend split, REST APIs, proxy, one-origin production serving |
| Backend | Express routes → controllers → services, middleware, validation with Zod, error handling |
| Database | Prisma schema, relations with cascade delete, unique constraints, transactions, seeding |
| Security | bcrypt hashing, JWT, ownership checks (404 not 403), file-signature checks, rate limits, CSP, secrets in `.env` |
| AI | Prompt design, structured outputs, prompt-injection defence, provider adapter (Gemini/Claude), retries with backoff, honest demo mode |
| Frontend | React components, hooks, Context, React Router, lazy loading, Tailwind responsive design |
| Accessibility | Labels, ARIA states, focus, contrast, not relying on colour, transcripts, user-controlled display modes |
| Gamification | Server-side rewards, idempotency, streak logic, achievements |
| Debugging | Read the error → find which process or file → isolate (same input, different environment) → minimal test + sanity check → fix the root cause → verify |

### What to learn next
- Automated tests (Vitest for the frontend, supertest for the API) so these checks run with one command.
- Git and GitHub: commit history, branches, pull requests.
- Deploying online (e.g. Render or Railway for the backend, with PostgreSQL instead of SQLite).
- Streaming AI responses so long sections appear word by word.

---

## AccessED improvement — Phase 1: Explain in the learner's language (2026-12-07)

### Why
An audit found that the language choice only affected the Translation section. A learner who reads
Bangla better than English got the explanation, notes, vocabulary, quiz and audio in English, and the
audio was hard-coded to an English voice. That left the "Understand" barrier only half removed.

### What we built
- Every format is now written in the chosen language, with English technical terms kept in brackets.
  The learner still learns the English words used in class and exams.
- Vocabulary keeps the English word, pronunciation and example sentence, but explains it in the learner's language.
- The Simple Explanation has plain-language rules: no copied sentences, about 15 words per sentence or fewer.
- The audio player uses a voice for that language, and says honestly when the device has none.
- The "Explain it in" picker is always visible (before, it only appeared for Translation).
- Saved sessions record `explainLanguage`, the language the content is actually in. Demo mode is always English.

### Files and their roles
| File | Change |
|---|---|
| `backend/src/services/ai/prompts.ts` | `languageRule()` and `PLAIN_RULES` added to every task |
| `backend/src/services/ai/index.ts` | Sets `explainLanguage`; "translate into English" becomes "unavailable" |
| `backend/src/services/ai/schemas.ts` | Optional `explainLanguage` field |
| `backend/src/controllers/learningController.ts` | Retry keeps the session's own language |
| `frontend/src/utils/language.ts` | NEW: language name → code (`bn-IN`) → installed voice |
| `frontend/src/components/learning/AudioPlayer.tsx` | Voice per language, loads voices asynchronously, missing-voice notice, splits on "।" |
| `frontend/src/components/learning/SectionViews.tsx` | `lang` attribute on each section; English parts of vocabulary marked `lang="en"` |
| `frontend/src/pages/OutputSelectionPage.tsx` | "Explain it in" card |
| `frontend/src/pages/LearningStudioPage.tsx` | "Explained in Bengali" banner; demo banner says demo content is English |
| `frontend/src/context/LearningDraftContext.tsx` | Default language English; storage key v3 |

### Key concepts
- **Backward-compatible data change:** a new optional field. Old rows don't have it, so the code treats them as English. No database migration is needed.
- **`lang` attribute (WCAG 3.1.2):** tells screen readers and speech voices which language a piece of text is in. It can change inside one card.
- **Async browser APIs:** `speechSynthesis.getVoices()` can be empty at first; listen for `voiceschanged`.

### Problems and solutions
- **Problem:** after the change, the test still returned 100% English and `explainLanguage` was missing.
  **Cause:** old test servers were still running on the same ports. Stopping `npx` didn't stop its child `node` process, so the new server couldn't bind the port and exited, and the OLD code answered.
  **Fix:** found the process IDs with `netstat -ano`, stopped them, and restarted.
  **Lesson:** if a change "does nothing", first prove the running program is the code you changed.

### How to test Phase 1
1. `npm run dev` and log in, then Learn → Use sample text → Continue.
2. In "Explain it in", choose **Bengali**. Select Simple Explanation, Vocabulary, Quiz and Audio, then Generate.
3. Expect Bangla text with English terms in brackets, and a teal "Explained in Bengali" banner.
4. Vocabulary: the word and example sentence are English; the meaning is Bangla.
5. Audio: on a device with a Bangla voice (most Android phones) it reads Bangla. Otherwise you see the amber "no Bengali voice" notice.
6. Choose English + Translation: an amber hint appears, and the Translation section says it needs another language.

Measured result (sample chapter, live Gemini): Bengali-script share went from 0% to Simple 78%, Audio 91%, Quiz 85%, Vocabulary 51% (by design).

### What to learn next
Phase 2: automatically check that the "simple" output really is simple (sentence length, copying from the source), and add a Bangla demo pack so the demo works with no internet.

---

## AccessED improvement — Phase 2: Plainness guardrail and offline Bangla demo pack (2026-12-07)

### Why
- A prompt only ASKS the AI for plain language. In the audit, the "simple" output copied the source word for word. We now CHECK it with ordinary code.
- Gemini's free tier returned "503 busy" during testing, even after 4 automatic retries. A demo that depends on the internet can fail in front of judges.

### What we built
- **Plainness guardrail** for Simple Explanation and Audio: measure the average sentence length, very long sentences (over 25 words), and sentences that copy 8+ words in a row from the source. If the output fails, ask the AI once more, naming the copied sentences, and keep the plainer attempt. If the rewrite fails because the AI is busy, the first answer is kept.
- **Prepared Bengali pack** for the sample chapter (all 7 formats). Choosing Bengali works with no key and no internet: 25 ms instead of about 20 s.
- Honest labels: the demo banner says the Bengali pack was AI-generated in advance and checked by hand.

### Files and their roles
| File | Change |
|---|---|
| `backend/src/utils/readability.ts` | NEW: `measurePlainness()`, pure functions with no AI and no database |
| `backend/src/services/ai/generators.ts` | `generatePlain()`: generate → measure → maybe rewrite → keep the better one |
| `backend/src/services/ai/demoPackBengali.ts` | NEW: the reviewed Bengali pack |
| `backend/src/services/ai/demoContent.ts` | Serves prepared packs; `demoExplainLanguage()` |
| `backend/src/services/ai/index.ts` | Demo `explainLanguage` comes from `demoExplainLanguage()` |
| `frontend/src/pages/LearningStudioPage.tsx` | Accurate demo banner for each pack |

### Key concepts
- **Guardrail:** verify AI output with deterministic code instead of trusting it. Cheap, predictable, and explainable to judges.
- **Shingles (n-grams):** every run of 8 consecutive words. If the source and the output share one, a phrase was copied.
- **Testing with a fake:** to test the retry logic without the network, we replaced the AI module with a fake that returns a "bad" answer and then a "good" one. Fakes make tests fast and repeatable.
- **Unicode normalization (NFC):** some letters, like Bangla য়, can be stored as one code point or as two, yet look identical. Normalize both texts before comparing or searching.
- **Review AI content before it ships:** the review found typos, an inconsistent term, a technical slip (calling the ADC a "pin"), and an invented example labelled "from your material".

### Problems and solutions
- **The threshold was too lenient:** the first version allowed one copied sentence, so the audit's copied sentence passed. Zero copies are now allowed. Lesson: test a check against the exact case it was built for.
- **The `grep -v "e.g."` surprise:** in grep, `.` means any character, so the pattern also matched "Bengali" and hid lines. Use `grep -F` for plain text.
- **The fake couldn't replace a module export:** tsx makes exports read-only. We intercepted `require("./llm")` instead.
- **A fix script found 0 matches:** Unicode normalization (above). The script was built to fail loudly instead of silently skipping, which is how we noticed.
- **The live AI returned 503 busy:** Google's free tier was overloaded. The app showed a friendly error. This is the reason the offline pack exists.

### How to test Phase 2
1. **Offline Bangla:** in `backend/.env`, temporarily put `#` in front of the `GEMINI_API_KEY` line and save. The server reloads by itself.
   Learn → Use sample text → Explain it in **Bengali** → select everything → Generate. Expect an instant Bangla pack and the amber demo banner mentioning the prepared Bengali pack.
   Remove the `#` afterwards and save.
2. **Guardrail:** with the key on, generate a Simple Explanation. If the AI's first answer is not plain enough, the backend terminal prints `Plainness check failed ... asking for a rewrite`.

### What to learn next
Phase 3: the Bridge view. The original English paragraph next to a simple explanation in the learner's language, reusing `measurePlainness()` to show the difference.

---

## AccessED improvement — Phase 3: The Bridge view (2026-12-07)

### Why
The most memorable demo moment: the learner keeps the English text they'll be examined on, with a
simple version in their own language beside each paragraph, and can tap any hard English word.
It builds skill instead of replacing the original, which sets it apart from "translate the whole document" apps.

### What we built
- A new format, **Bridge**, listed first. One row per paragraph: the English original next to a simple version (stacked on phones).
- Highlighted English terms are buttons: tap, or Tab + Enter, to see the meaning in the learner's language.
- "Listen in English" and "Listen in Bengali" buttons on every row, with a message if the device has no voice for that language.
- A "Show the English original" switch for learners who only want the simple side.
- A Bengali Bridge in the offline demo pack.

### Files and their roles
| File | Change |
|---|---|
| `backend/src/utils/text.ts` | `splitParagraphs()`: joins PDF line breaks, cuts very long paragraphs at sentence ends, merges headings into the next paragraph |
| `backend/src/services/ai/schemas.ts` | `bridgeAiSchema` (what the AI returns) vs `bridgeSchema` (what we store) |
| `backend/src/services/ai/prompts.ts` | `TASKS.bridge` |
| `backend/src/services/ai/generators.ts` | `generateBridge()`; `generatePlain()` generalized so Bridge reuses the Phase 2 guardrail |
| `backend/src/services/ai/geminiClient.ts` | Logs 429 errors, so "busy" and "quota used up" can be told apart |
| `frontend/src/components/learning/BridgeView.tsx` | NEW: the view, `findTermRanges()`, accessible term buttons |
| `frontend/src/utils/browser.ts` | `speak()` takes a language and reports a missing voice |
| `frontend/src/utils/outputs.ts`, `types/*` | Registers the format |

### Key concepts
- **Two schemas for one feature:** the AI returns only paragraph NUMBERS plus explanations, and the server attaches the original text. The AI can never change the learner's own words.
- **Validate AI output against reality:** a "term" is kept only if it really appears in its paragraph.
- **Accessible disclosure pattern:** `<button aria-expanded>` plus an `aria-live` region, instead of hover tooltips that phones and keyboards can't use.
- **Server-side rendering as a test:** `renderToStaticMarkup()` turns a React component into HTML, so markup and ARIA attributes can be checked without a browser.
- **The type system as a checklist:** adding `bridge` to the formats made TypeScript flag the demo pack until it had a Bridge too.

### Problems and solutions
- **502 with an empty log:** the cause was a 429 from Gemini, but the client didn't log 429s. Added logging, then read the real message: **daily free quota exceeded**.
- **The logging didn't appear at first:** the test server ran `tsx` without `watch`, so it didn't reload. Restarted it (the same lesson as Phase 1).
- **A wrong guess:** I assumed the sign-up rate limit; the real cause was a test name under 2 characters. Check before assuming.
- **The quota was used up:** so the Bengali Bridge demo content was written by Claude (an AI assistant) and term-checked by script (disclosed in the file). Bridge logic was tested with a fake AI. **A live test of the Bridge prompt is still to do** after the quota resets.

### How to test Phase 3
- **Offline (works now):** comment out `GEMINI_API_KEY` in `backend/.env`, then run `npm run dev`. Learn → sample → Explain it in **Bengali** → **Bridge** → Generate.
  Tap underlined words, press Tab to move between them, try "Listen", and untick "Show the English original". Narrow the browser window to see the phone layout.
- **Live (after the quota resets):** with the key on, choose Bridge in Bengali and English. Check that each simple paragraph matches its original, and that underlined words make sense.

### What to learn next
Phase 4: before/after evidence. The same questions before and after studying, plus a reading-level comparison using `measurePlainness()`.

---

## AccessED improvement — Phase 4: Before/after evidence (2026-12-07)

### Why
The competition asks for "a concrete before-and-after improvement". Claims aren't evidence; measurements are.
Phase 4 adds two kinds, and uses no extra AI calls (the Gemini quota was used up).

### What we built
- **Reading load panel** on the Bridge: average sentence length, sentences over 25 words, and Flesch Reading Ease (English only), for the original vs the simple version.
  Sample chapter: Flesch 16 ("very difficult"), 19.5 words per sentence, 4 long sentences. The Bengali Bridge averages 10 words per sentence.
- **Before/after check:** read the English original → answer 3 questions (answers hidden) → study → the same questions again → "Before 1/3 → After 3/3".
  It reuses the pack's own Quiz questions. The server grades, and each phase can be taken once per pack (a database unique rule).
- **`npm run evidence`:** anonymous totals for the submission (learners, average before and after, by language), with the honest limits printed next to the numbers.
- On the selection page, choosing Bridge without Quiz offers a one-click "Add Quiz".

### Files and their roles
| File | Change |
|---|---|
| `backend/prisma/schema.prisma` | NEW `ComprehensionCheck` table, `@@unique([sessionId, phase])`, cascades on account or pack delete |
| `backend/src/controllers/checkController.ts` | NEW: `GET /api/checks/:sessionId`, `POST /api/checks` |
| `backend/scripts/evidence.ts` | NEW: the anonymous evidence report (`npm run evidence`) |
| `frontend/src/components/learning/ComprehensionCheck.tsx` | NEW: the 3-step check with native radio buttons |
| `frontend/src/utils/readingStats.ts` | NEW: sentence statistics, syllable estimate, Flesch formula |
| `frontend/src/components/learning/BridgeView.tsx` | Reading load table |
| `frontend/src/pages/LearningStudioPage.tsx`, `OutputSelectionPage.tsx` | Show the check; "Add Quiz" hint |

### Key concepts
- **Database-enforced rules:** a unique index makes the database refuse a second "before" (Prisma error `P2002` → HTTP 409). This holds even if the frontend has a bug.
- **Experiment design basics:** hide the answers in the pre-test; use the same questions before and after; name the weakness (the practice effect) instead of hiding it.
- **Native form controls first:** `<input type="radio">` in `<fieldset>`/`<legend>` gives keyboard arrows and screen-reader support for free.
- **Additive schema change:** a new table changes no existing data. `dev.db` was backed up first anyway (`prisma/dev.backup-before-phase4.db`, which is git-ignored because it ends in `.db`).

### Problems and solutions
- **The QuizPlayer reveals each answer immediately**, which would spoil the "before" check. Built a separate form instead of reusing it.
- **The Prisma "update available" box hid the `db push` result.** Verified by querying the table list directly instead of trusting output that wasn't shown.
- **The backup name wasn't git-ignored** (`*.db` didn't match `dev.db.backup-…`). Renamed it to end in `.db`.

### How to test Phase 4
1. `npm run dev` (offline demo works). Learn → sample → Bengali → **Bridge + Quiz** → Generate.
2. In the Studio, check the "Reading load" table at the top of the Bridge.
3. Do Step 1 (answers hidden) → study → "I've studied. Check me again" → see Before → After, then "Show the answers".
4. Reload the page: the results stay, and the check can't be retaken.
5. `npm run evidence`: the demo account is skipped. Use `npm run evidence:all` to include the demo account and see your own test.

### What to learn next
Phase 5: the story. One name, one defined learner, AI disclosure, limitations, and a 3-minute demo script that uses these numbers.

---

## AccessED improvement — Phase 5: The story, transparency and the demo (2026-12-07)

### Why
Judges spend 2–3 minutes per project. Without one clear learner, barrier and before/after, even good engineering reads as "another AI study app".
The competition also requires disclosure of AI help, libraries, datasets, pre-existing work and limitations.

### What we did
- **One name:** every visible "LearnBridge" became **EduBridge** (UI, page titles, AI system prompt, package names, logo label).
  Internal browser storage keys (`lb_…`) were kept, so existing logins and settings still work.
  The new demo login is `demo@edubridge.test` / `edubridge-demo-2026` (`npm run seed` added it; the old login still works).
- **Landing page:** opens with the learner's problem and a real Bridge example (an English sentence, an underlined term, its Bangla meaning and the simple Bangla version).
  The XP card became "Before and after, in your own numbers".
- **`SUBMISSION.md` (NEW):** written for judges, with one section per requirement (learner, task, barrier, Bridge, before/after table, accessibility, build, disclosure, limitations).
  Every claim was checked against a measurement; unverifiable items are marked `⚠️ TODO` for the developer.
- **README:** a new opening, 8 formats, demo mode with the Bengali pack, a free-quota warning, accessibility without a compliance claim, the new API and commands.
- **DEMO_SCRIPT.md:** rewritten as a 3-minute, learner-centred walkthrough recorded in demo mode, with an honest evidence slide.

### Key concepts
- **Audience-first writing:** the README serves people running the code; SUBMISSION.md serves judges. Different readers, different documents.
- **Claims must match evidence:** two of our own numbers were wrong in the first draft (the Bengali-percentage range was too narrow, and the Bridge figures came from the prepared pack, not live AI). Re-measuring before publishing caught both.
- **Don't overclaim accessibility:** "follows WCAG practices" is honest; "WCAG compliant" needs a real audit.
- **Markdown tables and `|`:** a bare pipe inside a table cell splits the cell. Reword it or escape it.

### How to check Phase 5
1. `npm run dev` → the landing page shows the Bridge example. Log in with `demo@edubridge.test` / `edubridge-demo-2026`.
2. Read SUBMISSION.md as if you were a judge. Resolve every `⚠️ TODO` (search for it). There are 10.
3. Rehearse DEMO_SCRIPT.md with a timer. Aim for under 3:00.

### What to learn next
Phase 6: reliability and polish. Quiz arrow keys, Bangla text from photos, and the deployment or recording checklist.

## AccessED improvement — Phase 6: Reliability (2026-12-07)

### Why
A judge's laptop, a slow network or an empty AI quota can break a live demo.
Automated checks catch these problems before the judges see them. They also prove that the claims in SUBMISSION.md still hold after later changes.

### What we did
- **Quiz keyboard fix:** the quiz options were `<button role="radio">`. That pretends to be a radio button but lacks arrow-key support.
  They are now real `<input type="radio">` elements inside labels, so the browser provides arrow keys and screen-reader announcements for free.
  `useId` gives each quiz its own radio group name.
- **`npm test` (NEW):** 26 automated tests in `backend/tests/` and `frontend/tests/`.
  They cover the plainness guardrail, Bridge merging and term filtering, demo-pack integrity and the reading-load maths.
- **Dependency injection:** `generators.ts` takes an optional `generate` function in `Options`.
  Normally it is the real AI; tests pass a **fake AI** that returns prepared answers and records what it was asked.
  So the tests check *our* logic with no network and no quota.
- **`npm run preflight` (NEW):** a read-only demo-day checklist (`backend/scripts/preflight.ts`).
  It checks `.env` and JWT, the AI mode and key format, the database, the comprehension-check table, the demo account, all 8 Bengali demo formats, and whether the builds are up to date.
  It prints ✅/⚠️/❌ with a fix and exits with code 1 if anything would break the demo.
- **Dropped on purpose:** Bangla OCR (text from photos). Too big and too risky this close to the deadline.

### Key concepts
- **Unit test:** a small program that runs a piece of your code with known input and checks the output (`assert`). Node has a built-in runner (`node:test`); `tsx --test` lets it run TypeScript.
- **Test the failure path too:** we ran preflight against a database without the demo account to confirm it really prints ❌ and exits with 1. A checker that never fails proves nothing.
- **Exit codes:** 0 means success, anything else means failure. Scripts and CI read this number, not the text.
- **Why preflight reads `.env` before importing app code:** `env.ts` stops the process on a bad JWT_SECRET. Checking first lets us print a helpful fix instead of dying silently.
- **Globs on Windows:** `cmd.exe` doesn't expand `tests/*.test.ts`, but Node's test runner expands it itself, so the same script works everywhere.

### How to check Phase 6
1. From the project root, run `npm test`. Expect `pass 26` and `fail 0`. The "Plainness check failed…" lines are expected: the tests feed the guardrail a deliberately copied answer.
2. Run `npm run preflight`. Expect ✅ lines and "Ready for the demo." Two ⚠️ build lines only mean you changed code since the last `npm run build`.
3. Break something on purpose, for example temporarily rename `samples/microcontrollers.txt`, then run preflight again. You should see ❌ and a fix. Rename it back.
4. In the Learning Studio, Tab into a quiz and use the arrow keys to move between options.

### What to learn next
Real-world checks that code can't do: the Bangla voice on your phone, a fluent Bangla reader reviewing the demo pack, a small learner trial for `npm run evidence`, and the ⚠️ TODOs in SUBMISSION.md.

## AccessED improvement — Phase 7: Save the work and sharpen the focus (2026-12-08)

### Why
Judges form an opinion in seconds. Our first screen after login led with XP and streaks, which says "study game" rather than "removes a language barrier".
Also, six phases of work existed only as uncommitted changes: one mistake could have lost them.

### What we did
- **Saved the work in git** on a new branch `accessed-improvements` (one commit for Phases 1–6, one for Phase 7).
  Before committing we checked that `.gitignore` keeps out `.env`, the database and builds, and scanned for anything shaped like an API key.
- **Dashboard leads with the Bridge.** A one-click **"Try a sample chapter in Bangla"** button opens the format page with Bengali, Bridge and Quiz already ticked; the learner can still change them.
  XP, streak and the weekly chart moved to a small "Your progress" card. The sample XP chart for new users is gone, so we no longer show made-up data.
- **`FORCE_DEMO_MODE=true`** in `backend/.env` makes the app use demo mode even when a key is present, so a public link can't use up the quota.
- **Cost note in SUBMISSION.md:** Bridge + Quiz = 2–3 AI requests per chapter; reopening a saved pack uses none.

### Key concepts
- **Git branch:** a separate line of commits. `main` is untouched; you can merge `accessed-improvements` into it when you're happy (`git switch main` then `git merge accessed-improvements`).
- **One commit vs. one per phase:** git stores whole file versions. Files changed in several phases can't be split by phase afterwards, so the commit message lists the phases instead.
- **A single switch point:** every "should we call the AI?" decision goes through `aiEnabled()`, so one setting there controls the whole app. Keep such decisions in one place.
- **Verify behaviour, not labels:** we ran the real generation code with the key loaded and the switch on, and checked `isDemo: true`.

### How to check Phase 7
1. `npm run dev`, log in. The first card is "Understand a chapter with the Bridge". Click **Try a sample chapter in Bangla**: Bengali, Bridge and Quiz should already be selected.
2. Put `FORCE_DEMO_MODE="true"` in `backend/.env`, save, and run `npm run preflight`. You should see "AI mode: DEMO - FORCE_DEMO_MODE is on". Set it back to `"false"` for live use.
3. `git log --oneline` shows the new commits.

### What to learn next
Phase 8: checks on real devices and with real readers (phone audio, a Bangla review, a screen reader, the live Bridge once the quota resets).

## AccessED improvement — Phase 8: Checks with real AI, real devices and real readers (2026-12-08)

### Why
Automated tests check our code with a fake AI. They can't tell us whether the real AI writes good Bangla, whether a phone can read it aloud, or whether a screen reader user can follow the Bridge.

### What we did (Claude's part)
- **One live Bridge run** on the sample (1 Gemini request, 14 s). The numbers looked great: 94% Bengali script, 13 words per sentence, nothing copied.
  **Reading the output found two problems the numbers missed:**
  1. A word made of **Tamil and Malayalam letters** inside a Bengali sentence (the meaning of "ADC").
  2. "GPIO" translated as "generalized" instead of "general-purpose".
- **Script check (NEW):** `wrongScriptWords()` in `readability.ts` flags any word containing letters from the wrong Indian alphabet.
  The guardrail became `generateChecked()` and now runs on **every** format, not just three. A failed check triggers one rewrite that names the bad word.
- **6 new tests (33 in total)**, including the exact live sentence, and a check that the demo pack is clean.
- **`npm run review-sheet` (NEW):** turns the demo pack into `docs/bangla-review.md`, 77 items with English beside Bangla and OK/Needs change boxes, so a reviewer never reads code.
- **`TESTING.md` (NEW):** the live result, plus step-by-step checklists for the phone (D) and NVDA (E). Result columns are left blank until someone actually does the test.

### Key concepts
- **Numbers aren't enough; read the output.** Every metric passed, yet a learner would have seen garbled letters. Metrics find *known* problems; reading finds new ones. Then you turn the new problem into a metric (the script check) so it's caught automatically next time.
- **Unicode blocks:** each script has its own range of code points (Bengali U+0980–U+09FF, Tamil U+0B80–U+0BFF…). The danda "।" lives in the Devanagari block but every Indian script uses it, so the check must allow it. Our first count wrongly flagged 23 dandas as "Devanagari".
- **Escapes through layers:** `"\n"` written in a shell heredoc, then Python, then TypeScript turned into a real line break and broke the code. The compiler caught it; the Edit tool writes text exactly, so it's safer for such edits.
- **Some checks need people:** a factual mistranslation (GPIO) can't be caught by code. That's why the fluent review matters.

### How to check Phase 8
1. `npm test` → `pass 33`. The lines "Check failed for bridge (… wrong script)" are expected: tests feed it a bad answer on purpose.
2. `npm run review-sheet` → writes `docs/bangla-review.md`. Open it in VS Code's Markdown preview (Ctrl+Shift+V).
3. Do TESTING.md sections C, D and E, and fill in the Result columns.

### What to learn next
Phase 9: a small learner trial, the evidence that matters most to judges.

## AccessED improvement — Phase 9: Preparing a fair learner trial (2026-12-08)

### Why
Judges' first question is "does it help a real learner?". A small trial answers it, but only if it is **fair** (the numbers mean what they claim), **private** (minors' data) and **clean** (no test data mixed in).

### What we found and fixed (Claude's part)
- **A fairness hole:** the whole learning pack was visible below the "before" check, and the **Quiz showed the same 3 questions with instant answers**.
  A student could read the Bangla first (inflating "before"), or do the quiz in between (inflating "after").
  **Fix:** the pack stays hidden until step 1 is saved, and the Quiz stays locked until step 3. A "Skip the check" button keeps anyone from getting stuck.
  `ComprehensionCheck` reports its step to the studio page through `onPhaseChange`.
- **Tested in a real browser:** a Node script drove headless Chrome over the DevTools protocol, with no new dependencies. 21/21 checks passed: hidden, unlocks live, quiz locked, skip remembered, no JavaScript errors.
- **Anonymous trial accounts:** `npm run trial:accounts` creates `trial01–06@trial.invalid` and prints login cards. `npm run trial:delete` removes them and all their data.
- **Clean evidence:** `npm run evidence:trial` counts only trial accounts and lists every learner (A, B, C…), not just averages.
  In testing it showed 2 learners where the unfiltered report showed 4. That is the contamination it prevents.
- **`TRIAL_KIT.md`:** permission and consent (student, Bangla draft, parent), a minute-by-minute session script, facilitator rules, 3 interview questions, an observation sheet and a reporting template.

### Key concepts
- **Validity:** a measurement is only useful if nothing else can explain the result. Seeing the answers between "before" and "after" would explain any gain, so we removed that path.
- **Lifting state up:** a parent component needs to know something a child loaded, so the child reports it with a callback prop (`onPhaseChange`).
- **Browser automation:** Chrome can be controlled through its DevTools protocol (`--remote-debugging-port`): open pages, run JavaScript in them, read the text. Testing frameworks like Playwright use the same protocol.
- **`.invalid` domain:** reserved by internet standards, so it can never belong to a real person. It's safe for fake accounts.
- **Research ethics basics:** voluntary, informed consent (parents too for minors), no names, a right to stop, and deleting the data afterwards.

### How to check Phase 9
1. `npm run dev`, log in, then **Try a sample chapter in Bangla** → Generate. Only the check is visible. Save the step 1 answers and the Bridge appears, with the Quiz locked. Finish step 3 and the Quiz opens.
   (Use a **new** pack for this, because each pack's check can only be done once.)
2. Read TRIAL_KIT.md as if you were running the session tomorrow. Is anything unclear?

### What to learn next
Run the trial. Then Phase 10: a live link judges can open.

## AccessED improvement — Phase 10: Getting ready for a public demo link (2026-12-08)

### Why
Judges can't run your laptop. A link they can open in 10 seconds is worth far more than install instructions. But a public link is a different world: a proxy in front, many people sharing one demo login, strangers, and a disk that gets wiped.

### What we found and fixed
- **Rate limits behind a proxy:** on Render, every visitor arrives through Render's proxy, so Express would see one address for everyone and the limits would be shared.
  The new `TRUST_PROXY=1` setting tells Express to read the real address from the proxy's `X-Forwarded-For` header. It stays off on a laptop, where trusting it would let anyone fake their address.
- **The shared demo login would lock out judges:** the login limit counted successful logins too, so the 11th judge in 15 minutes would have been blocked.
  Now only failed attempts count, keyed by email and address together.
- **Anyone could delete the demo account**, since its password is in the docs. It now returns 403.
- **Port:** hosts set `PORT`; we use `API_PORT` first, then `PORT`.
- **Hosting files:** `render.yaml` (the Blueprint), `.node-version`, `npm run start:hosted` (database, then demo account, then server, because free disks are wiped), and `npm run smoke -- <url>` (13 checks of a running copy).

### Deployment rehearsal
We cloned the repo into an empty folder and ran Render's exact build and start commands, with no `.env`, `PORT=10000` and a fresh database. Then the smoke test passed 13/13.
A clean clone is the honest test: it only contains what's committed, which is exactly what Render gets.

### Key concepts
- **Reverse proxy:** a server in front of yours that receives visitors' requests and passes them on. Your app sees the proxy's address unless you trust its forwarded header.
- **Ephemeral disk:** the free server's files vanish on restart, so a SQLite database there is a scratchpad. That's fine for a demo, but not for real users.
- **Infrastructure as code:** `render.yaml` describes the service in the repo, so the setup is repeatable and reviewable, not a list of clicks.
- **Smoke test:** a quick end-to-end check that the most important paths work. You run it after every deploy.
- **`npm audit`:** it lists known vulnerabilities. Judge them by where they are (here, a build-time tool) before forcing upgrades.

### How to check Phase 10
Follow DEPLOY.md, then run `npm run smoke -- <your link>` and expect 13 ✅.

## AccessED improvement — Phase 11 (Claude's part): Video and final submission prep (2026-12-08)

### What we did
- **`npm run submission-check` (NEW):** the final gate. It lists every `⚠️ TODO` in SUBMISSION.md, broken links between the docs, manual tests without a result, and commits not yet on GitHub. It found 15 open items, all yours to resolve.
- **Video:** measured the script at about 130 spoken words per minute. It fits: about 147 s of speech in 180 s.
  **VIDEO_GUIDE.md** covers preparing, recording (Clipchamp), editing, **captions** (upload the transcript to YouTube) and uploading.
- **Removed an overclaim** from the video: "works with a screen reader" became "built for screen readers", because the NVDA test isn't done yet.
- **A judge's read-through of SUBMISSION.md** fixed 7 issues: an unreproducible "21 checks" claim, an untested screen-reader claim, stale commands, a missing live figure, and an **incomplete AI-assistance disclosure**.
- **`npm run e2e -- <url>` (NEW):** the browser test of the fair check is now in the repo, so judges can reproduce it. It finds Chrome or Edge, refuses to run in live AI mode, and deletes its test account. 21/21 pass, and the refusal was tested too.

### Key concepts
- **Reproducibility:** a claim like "tested, 21 checks" is only evidence if someone else can re-run it. Evidence that lives only on the developer's machine doesn't count.
- **Disclosure is a living document:** every phase added AI-written work, so the disclosure must grow with it. Under-disclosing is the most serious risk in a competition.
- **Accessible media:** captions for deaf viewers, and narration that describes the screen for blind viewers.
- **Test your safety guards:** we started a server in live mode on purpose and confirmed the e2e test refused before spending anything.

### What's left (yours)
Run `npm run submission-check` and work down its list: the Bangla review, phone and NVDA tests, the trial, pushing to GitHub and deploying (DEPLOY.md), recording (VIDEO_GUIDE.md), and the 11 TODOs.
