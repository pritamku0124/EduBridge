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
