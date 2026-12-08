# EduBridge

**Understand English textbooks in your own language, without losing the English words you'll be examined on.**
Built for the **AccessED** challenge (direction: *Understand*).

**Who it's for:** students who learned in one language (for example Bangla) but now study in English.
They can handle the ideas; the dense academic English is what stops them.

**What it does:** a student uploads a chapter (PDF, a photo of the page, or pasted text) and chooses **"Explain it in: Bengali"** (or one of 13 other languages).
The **Bridge** shows each original English paragraph beside a simple version in their language. Hard English words are underlined, and tapping one shows its meaning.
A 3-question **before/after check** shows whether it helped.

➡️ **Judges:** the full story, evidence, limitations and AI disclosure are in **[SUBMISSION.md](SUBMISSION.md)**. The 3-minute walkthrough is in [DEMO_SCRIPT.md](DEMO_SCRIPT.md).

The student chooses formats, and EduBridge generates **only those**, all written in the chosen language with English technical terms kept in brackets:

| Format | What the student gets |
|---|---|
| **Bridge** | Each English paragraph beside a simple version in their language; tap underlined words for meanings; a "Reading load" comparison |
| Simple Explanation | Step-by-step, plain-language explanation with key terms (checked automatically for long or copied sentences) |
| Notes | Structured revision notes, definitions, exam takeaways |
| Audio | A narration read aloud in their language by the device's voice (play/pause/speed + highlighted transcript) |
| Examples | Real-life examples, labelled "from your material" or "extra" |
| Quiz | Multiple-choice questions with instant feedback, graded by the server. With the Bridge, its first 3 questions power the before/after check |
| Vocabulary | Difficult English words: pronunciation, meaning in their language, an English example sentence |
| Translation | A full translation of the material |

Practice is also rewarded with XP, a daily streak and badges.

**Core flow:** Upload → choose language and formats → read across the Bridge → check yourself before and after.

---

## Quick start (Windows)

**Prerequisites:** Node.js 20+ (`node -v`) and npm 10+.

From the project root (`D:\project\EduBridge`):

```powershell
npm run setup
```

```powershell
npm run dev
```

Open **http://localhost:5173** and log in with the demo account below, or sign up.

`npm run setup` does everything:
1. installs packages for the root, `backend/` and `frontend/`;
2. creates `backend/.env` with a random login secret (if it doesn't exist yet);
3. creates the SQLite database;
4. adds the demo account and the sample chapter.

It's safe to run again; it never overwrites your data or keys.

### Demo account (synthetic, local only)

| Email | Password |
|---|---|
| `demo@edubridge.test` | `edubridge-demo-2026` |

(Databases created before the rename also still have the older `demo@learnbridge.test` / `learnbridge-demo-2026` login.)

---

## Turning on real AI generation

The AI runs **only on the backend**, so keys never reach the browser. Without a key, EduBridge runs in a clearly labelled **demo mode**.

### Option A: Google Gemini (free tier, default)
1. Get a key at https://aistudio.google.com/apikey (Google account → **Create API key**).
2. In `backend/.env`, set `GEMINI_API_KEY="…"`. Make sure it's on the **GEMINI** line, and keep `AI_PROVIDER="gemini"`.
3. Save (Ctrl+S). The running server reloads AI settings within a second, so no restart is needed.
4. Check http://localhost:5173/api/health. It should show `"aiMode":"live"`. If it says `demo`, the `aiNote` field explains why.

> **Privacy:** on Gemini's free tier, Google may use requests to improve its products. Use textbook or sample material, not private documents.

### Option B: Anthropic Claude (paid)
Set `ANTHROPIC_API_KEY="sk-ant-…"` and `AI_PROVIDER="claude"` in `backend/.env`, then save.

### Demo mode (no key, or no internet)
- The built-in **Microcontrollers** sample works fully in **Bengali**: all 8 formats, including the Bridge, from a prepared pack.
  That pack was AI-generated in advance and corrected by hand, and the app says so.
- In **English** the sample gets a hand-written pack for every format except the Bridge (which needs AI), plus a Hindi translation.
- Other material only gets what can be built directly from its own text: notes, a fill-in-the-blank quiz, a word list, and read-aloud text.
- Demo sessions show a **Demo mode** banner and a **Demo** tag.

> **Free-tier quota:** Gemini's free daily quota is small. It ran out during our testing after about 40 requests, and one full pack uses about 8.
> If you see "today's free limit was reached", wait for the quota to reset, or use demo mode. Don't test heavily right before a live demo.

---

## Running modes

| Mode | Command (from root) | Open | Use it for |
|---|---|---|---|
| Development | `npm run dev` | http://localhost:5173 | Coding: auto-reloads on every save |
| Production | `npm run build` then `npm start` | http://localhost:4000 | **The demo**: one fast server, optimised files |

> Stop `npm run dev` (Ctrl+C) before `npm run build`. On Windows the running server locks Prisma's files, and the build fails with `EPERM`.

## Public demo link

To put a demo-mode copy online for judges (free, on Render), follow [DEPLOY.md](DEPLOY.md). `npm run smoke -- <link>` then checks it end to end.

## Open it on your phone (same Wi-Fi)

1. Find your laptop's Wi-Fi address: run `ipconfig` and look for **IPv4 Address** under "Wireless LAN adapter Wi-Fi" (e.g. `192.168.1.6`). Vite also prints it as `Network:` when `npm run dev` starts.
2. On the phone, open:
   - development: `http://192.168.1.6:5173`
   - production: `http://192.168.1.6:4000`
3. Don't use `localhost` on the phone. There it means the phone itself.
4. **If it doesn't load:**
   - Windows Firewall may be blocking Node.js. Open Windows Security → Firewall & network protection → *Allow an app through firewall*, and tick **Node.js JavaScript Runtime** for **Private** networks.
   - Your Wi-Fi must be set to **Private** (Settings → Network → Wi-Fi → your network → Private).
   - Some public or college Wi-Fi blocks device-to-device traffic. A phone hotspot works as an alternative.

Copy works on phones (a fallback is used over plain http), and the audio player uses the phone's own voice.

---

## Sample files

`samples/` contains files to try uploading:
- `microcontrollers.txt`: the demo chapter.
- `photosynthesis.pdf`: tests PDF reading.
- `watercycle.png`: tests reading text in a photo (OCR).

The first image upload downloads ~10 MB of English OCR data into `backend/.cache/`, so it needs internet once.

## How XP works

All XP is decided **on the server**, and each activity is rewarded **once**:

| Activity | XP |
|---|---|
| Mark a section completed | +10 |
| Finish every section of a learning pack | +20 bonus |
| Finish a quiz (first attempt) | +5, plus +2 per correct answer |
| Listen to the whole audio explanation | +5 (also completes the Audio section) |

**Badges:** First Lesson · Five-Day Streak · Quiz Champion (100%) · Vocabulary Explorer (3 vocabulary sections) · Consistent Learner (10 sections).

**Streaks:** a missed day quietly restarts the streak at 1. Your longest streak is always kept, and EduBridge never shames a student for missing a day.

---

## Accessibility

- Keyboard navigable with visible focus rings, plus a "Skip to main content" link.
- Every button, input and image is labelled for screen readers. Each page has its own title.
- Text colours were chosen to meet WCAG AA contrast. States (selected, correct, locked) use icons and text, never colour alone.
- **Bridge:** underlined terms are real buttons (`aria-expanded`), and meanings appear in a live region. The quiz and the before/after check use native radio buttons, so arrow keys and screen readers work as expected.
- **Languages:** every section carries the right `lang` attribute, and the English words inside a Bangla card are marked `lang="en"`, so screen readers switch pronunciation.
- **Profile → Accessibility:** larger text, high contrast, easier reading spacing, reduce motion.
- Audio always comes with a highlighted transcript, and uses a voice for the chosen language. If the device has none, the app says so.
- **Not yet verified:** no independent audit or real screen-reader user testing has been done, so we don't claim WCAG compliance. See [SUBMISSION.md](SUBMISSION.md) → Limitations.

## Privacy and security

- Passwords are hashed with bcrypt. Logins use signed JWT tokens (7-day expiry).
- API keys live only in `backend/.env`, which is git-ignored and never sent to the browser.
- Uploaded files are read in memory and discarded. Only the extracted text is stored. Real file type is checked by its first bytes, not its name. 10 MB limit.
- Every material, session and quiz query is filtered by the logged-in user. Other students get a 404.
- Rate limits:
  - 10 login attempts per 15 minutes per email;
  - 20 new accounts per hour per network;
  - 30 AI generations per 10 minutes per student.
- Security headers via helmet (Content-Security-Policy, nosniff, etc.).
- Students can delete any material, any session, or their whole account (everything is removed).
- Only synthetic demo data is included. No real student records.

---

## Tech stack

| Part | Tools |
|---|---|
| Frontend | React 19, Vite 6, TypeScript, Tailwind CSS 4, React Router 7, Lucide icons, Recharts 3 |
| Backend | Node.js, Express 5, TypeScript (`tsx` in development) |
| Database | SQLite via Prisma ORM 6 |
| AI | Google Gemini (`@google/genai`) or Anthropic Claude (`@anthropic-ai/sdk`), with JSON validated by Zod |
| Files | multer (uploads), pdf-parse v2 (PDF text), tesseract.js (OCR) |
| Audio | Web Speech API (built into the browser) |

## Project structure

```
EduBridge/
├── SUBMISSION.md         for judges: learner, barrier, evidence, limitations, disclosure
├── DEMO_SCRIPT.md        the 3-minute walkthrough
├── package.json          root scripts: setup, dev, build, start, seed, test, preflight, evidence
├── scripts/setup-env.js  creates backend/.env with a random secret
├── samples/              files to try uploading
├── backend/
│   ├── prisma/           schema.prisma (database tables), seed.ts (demo data)
│   ├── scripts/          evidence.ts (before/after report), preflight.ts (demo-day check)
│   ├── tests/            automated tests (a fake AI, so no quota is used)
│   └── src/
│       ├── server.ts     security headers, API, serves the built website
│       ├── config/       .env loading (AI settings live-reload), Prisma client
│       ├── routes/       URL → controller
│       ├── controllers/  auth, materials, learning, quiz, progress
│       ├── middleware/   login check, uploads, rate limits, error handler
│       └── services/
│           ├── ai/           prompts, schemas, Gemini + Claude clients, demo mode
│           ├── pdf/ ocr/     text extraction
│           ├── learning/     safe session updates (transactions)
│           └── gamification/ XP, streaks, badges
└── frontend/src/
    ├── pages/            one file per screen (lazy-loaded)
    ├── components/       common, navigation, upload, learning, gamification, progress, dashboard
    ├── context/          login, learning draft, accessibility, rewards
    ├── services/         API calls
    └── types/ utils/ data/ hooks/
```

## API

All routes are under `/api`. "✓" means the request needs the header `Authorization: Bearer <token>`.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/health` | – | Server, database and AI mode |
| POST | `/auth/register` | – | Create account → `{ token, user }` |
| POST | `/auth/login` | – | Log in → `{ token, user }` |
| GET | `/auth/me` | ✓ | Current user + progress |
| PATCH | `/auth/me` | ✓ | Update name, language, favourite formats |
| DELETE | `/auth/me` | ✓ | Delete account and all its data |
| POST | `/materials/upload` | ✓ | Upload PDF / image / .txt (multipart `file`, optional `title`) |
| POST | `/materials/text` | ✓ | Save pasted text `{ title, text }` |
| GET | `/materials` | ✓ | Your materials with their sessions |
| GET | `/materials/:id` | ✓ | One material with full text |
| DELETE | `/materials/:id` | ✓ | Delete a material and its sessions |
| POST | `/learning/generate` | ✓ | `{ materialId, outputs, language }`: generates **only** the listed outputs |
| GET | `/learning/sessions` | ✓ | Your sessions |
| GET | `/learning/sessions/:id` | ✓ | One session with content |
| PATCH | `/learning/sessions/:id/complete` | ✓ | `{ section }`: complete a section (+XP once) |
| POST | `/learning/sessions/:id/retry` | ✓ | `{ section }`: regenerate one section |
| DELETE | `/learning/sessions/:id` | ✓ | Delete a session |
| GET | `/quiz` | ✓ | Quiz challenges with attempts and best score |
| GET | `/quiz/:sessionId` | ✓ | Questions and past attempts |
| POST | `/quiz/submit` | ✓ | `{ sessionId, answers }`: server grades and awards XP |
| GET | `/progress` | ✓ | XP, streak, weekly chart, accuracy, history, badges |
| POST | `/progress/xp` | ✓ | `{ activity: "audio_listened", sessionId }`: verified, rewarded once |
| GET | `/progress/achievements` | ✓ | Unlocked badges |
| GET | `/checks/:sessionId` | ✓ | Before/after check: available?, and results so far |
| POST | `/checks` | ✓ | `{ sessionId, phase, answers }` (phase is `"before"` or `"after"`): graded by the server, once per phase |

## Commands

| Command (from root) | What it does |
|---|---|
| `npm run setup` | Install everything, create `.env`, database and demo data |
| `npm run dev` | Development: backend + frontend with auto-reload |
| `npm run build` | Production build of both |
| `npm start` | Run the production build on port 4000 |
| `npm run seed` | (Re)create the demo account and sample material if missing |
| `npm test` | 33 automated tests: plainness and script checks, Bridge merging, demo pack, reading maths. No AI calls |
| `npm run review-sheet` | Writes `docs/bangla-review.md`, the Bengali demo pack laid out for a fluent reviewer |
| `npm run preflight` | Demo-day checklist: settings, database, demo account, demo pack, builds. ✅/⚠️/❌ with a fix for each |
| `npm run e2e -- <url>` | Browser test (headless Chrome/Edge) that the before/after check is fair. The app must be in demo mode |
| `npm run submission-check` | Lists everything unfinished before submitting (TODOs, links, untested rows, unpushed commits) |
| `npm run evidence` | Anonymous before/after results for the submission (skips the demo account) |
| `npm run evidence:all` | The same, including the demo account (for testing) |
| `npm run trial:accounts` | Creates 6 anonymous trial logins and prints them as cards (see [TRIAL_KIT.md](TRIAL_KIT.md)) |
| `npm run evidence:trial` | Before/after results of the trial accounts only, learner by learner |
| `npm run trial:delete` | Deletes all trial accounts and their data |
| `npm run db:studio --prefix backend` | Browse the database visually |

## Environment variables (`backend/.env`)

| Name | Purpose |
|---|---|
| `API_PORT` / `API_HOST` | Where the server listens (default 4000 / 0.0.0.0 = reachable from the Wi-Fi) |
| `DATABASE_URL` | SQLite file (default `prisma/dev.db`) |
| `JWT_SECRET` | Signs login tokens. Required; `npm run setup` generates one |
| `AI_PROVIDER` | `gemini` or `claude` |
| `GEMINI_API_KEY` / `GEMINI_MODEL` | Gemini key and model (default `gemini-3.5-flash-lite`) |
| `ANTHROPIC_API_KEY` / `AI_MODEL` / `AI_EFFORT` | Claude key, model (default `claude-opus-5-5`) and effort |
| `TRUST_PROXY` | `1` when hosted behind a proxy (Render), so each visitor's real address is used for rate limits. Keep `0` on a laptop |
| `FORCE_DEMO_MODE` | `true` = never call the AI, even with a key. Use it for a public demo link so strangers can't use up your quota |

## Troubleshooting

| Problem | Fix |
|---|---|
| `/api/health` says `"aiMode":"demo"` | Read `aiNote`. Usually the key is on the wrong line or the file isn't saved |
| A section shows "The AI is very busy" | Free-tier overload. Wait a few seconds and press **Try again** (automatic retries already happened) |
| `EADDRINUSE` when starting | Another copy is already running on port 4000/5173. Close it first |
| `EPERM … query_engine` during build | Stop `npm run dev` before `npm run build` |
| Phone can't connect | See "Open it on your phone" (firewall, Private network) |
| "install scripts not yet covered by allowScripts" | Harmless. The needed approvals are saved in each `package.json` |
| Image upload fails the first time | OCR needs internet once to download its language data |

See [DEMO_SCRIPT.md](DEMO_SCRIPT.md) for the hackathon demo walkthrough and [LEARNING_LOG.md](LEARNING_LOG.md) for how everything was built and debugged.
