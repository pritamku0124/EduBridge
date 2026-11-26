# LearnBridge

**Understand Anything. Learn Your Way.** A gamified, personalized learning platform built for the **AccessED Hackathon**.

Students upload difficult study material (a PDF, a photo of a textbook page, or pasted text) and choose **exactly** how they want it explained. LearnBridge generates **only the formats they select**:

| Format | What the student gets |
|---|---|
| Simple Explanation | Step-by-step, plain-language explanation with key terms |
| Notes | Structured revision notes, definitions, exam takeaways |
| Audio | A narration read aloud by the browser (play/pause/speed + transcript) |
| Examples | Real-life examples, clearly labelled "from your material" or "extra" |
| Quiz | Multiple-choice questions with instant feedback, graded by the server |
| Vocabulary | Difficult words, simple meanings, pronunciation, example sentences |
| Translation | The material in 14 languages (Hindi, Tamil, Spanish, …) |

Then they practise, earn XP, keep a daily streak, and unlock badges.

**Core flow:** Upload → Select → Generate only selected outputs → Understand → Practise → Track progress.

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
| `demo@learnbridge.test` | `learnbridge-demo-2026` |

---

## Turning on real AI generation

The AI runs **only on the backend**, so keys never reach the browser. Without a key, LearnBridge runs in a clearly labelled **demo mode**.

### Option A: Google Gemini (free tier, default)
1. Get a key at https://aistudio.google.com/apikey (Google account → **Create API key**).
2. In `backend/.env`, set `GEMINI_API_KEY="…"`. Make sure it's on the **GEMINI** line, and keep `AI_PROVIDER="gemini"`.
3. Save (Ctrl+S). The running server reloads AI settings within a second, so no restart is needed.
4. Check http://localhost:5173/api/health. It should show `"aiMode":"live"`. If it says `demo`, the `aiNote` field explains why.

> **Privacy:** on Gemini's free tier, Google may use requests to improve its products. Use textbook or sample material, not private documents.

### Option B: Anthropic Claude (paid)
Set `ANTHROPIC_API_KEY="sk-ant-…"` and `AI_PROVIDER="claude"` in `backend/.env`, then save.

### Demo mode (no key)
- The built-in **Microcontrollers** sample gets a prepared demo pack for all 7 formats (translation in Hindi only).
- Other material only gets what can be built directly from its own text: notes, a fill-in-the-blank quiz, a word list, and read-aloud text.
- Demo sessions show a **Demo mode** banner and a **Demo** tag. They're never presented as AI output.

---

## Running modes

| Mode | Command (from root) | Open | Use it for |
|---|---|---|---|
| Development | `npm run dev` | http://localhost:5173 | Coding: auto-reloads on every save |
| Production | `npm run build` then `npm start` | http://localhost:4000 | **The demo**: one fast server, optimised files |

> Stop `npm run dev` (Ctrl+C) before `npm run build`. On Windows the running server locks Prisma's files, and the build fails with `EPERM`.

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

**Streaks:** a missed day quietly restarts the streak at 1. Your longest streak is always kept, and LearnBridge never shames a student for missing a day.

---

## Accessibility

- Keyboard navigable with visible focus rings, plus a "Skip to main content" link.
- Every button, input and image is labelled for screen readers. Each page has its own title.
- Brand colours meet WCAG AA contrast for text. States (selected, correct, locked) use icons and text, never colour alone.
- **Profile → Accessibility:** larger text, high contrast, easier reading spacing, reduce motion.
- Audio always comes with a highlighted transcript. Translations set the `lang` attribute for screen readers.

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
├── package.json          root scripts: setup, dev, build, start, seed
├── scripts/setup-env.js  creates backend/.env with a random secret
├── samples/              files to try uploading
├── backend/
│   ├── prisma/           schema.prisma (database tables), seed.ts (demo data)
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

## Commands

| Command (from root) | What it does |
|---|---|
| `npm run setup` | Install everything, create `.env`, database and demo data |
| `npm run dev` | Development: backend + frontend with auto-reload |
| `npm run build` | Production build of both |
| `npm start` | Run the production build on port 4000 |
| `npm run seed` | (Re)create the demo account and sample material if missing |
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
