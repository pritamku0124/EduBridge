# Deploying EduBridge (a free public demo link)

EduBridge runs as **one web service**: the Node server serves both the API and the built website. These steps use [Render](https://render.com)'s free tier: no credit card, and it deploys from GitHub. Everything Render needs is in [render.yaml](render.yaml).

## What the free demo link is (and isn't)

| Fact | Effect |
|---|---|
| **Demo mode is forced** (`FORCE_DEMO_MODE=true`) | No AI key is on the server, so no quota can be spent. Visitors get the prepared packs: the Microcontrollers sample in Bengali or English. Other uploads get the sections that can be built from the text alone, clearly labelled. |
| **It sleeps after about 15 minutes without visitors** | The first visit after that takes up to about a minute. Open it yourself a few minutes before judges look, or before recording. |
| **The disk is wiped on every restart and deploy** | Accounts and packs made there disappear. On every start, the server recreates the database, the demo account and the sample chapter, so the demo login always works. |
| **The demo account is shared** | Anyone with the docs can log in, and everyone sees the same Library. The account can't be deleted. |

## Steps

### 1. Put the code on GitHub
The code must be on GitHub for Render to read it. Run these from `D:\project\EduBridge`:

```
git switch main
git merge accessed-improvements
git push origin main
```

- `git switch main` moves you to the main branch.
- `git merge` brings in all the improvement commits.
- `git push` uploads them, so GitHub's `main` shows the finished project.

Expected: `git push` ends with a line like `main -> main`.
If it asks you to sign in, use your GitHub account; a browser window may open.

### 2. Create the service on Render
1. Sign up at render.com with **"Sign in with GitHub"** (the easiest way to give it access to the repository).
2. Dashboard → **New** → **Blueprint**.
3. Choose the **EduBridge** repository. If it isn't listed, click "Configure GitHub" and allow Render access to it.
4. Render reads `render.yaml` and shows one service, **edubridge**. Click **Apply** (or **Deploy Blueprint**).
5. Wait for the first build (about 5–10 minutes) until the log says `EduBridge API running` and the status is **Live**.
6. Your link is at the top of the service page, like `https://edubridge-xxxx.onrender.com`.

You don't add any secret by hand: Render generates `JWT_SECRET` itself, and no AI key is needed.

### 3. Check it
From `D:\project\EduBridge`:

```
npm run smoke -- https://edubridge-xxxx.onrender.com
```

Expected: 13 ✅ lines and "All checks passed: the link is ready for judges." The first line can take about a minute if the service was asleep.

Then open the link on a **phone** and a **laptop**:
- log in with `demo@edubridge.test` / `edubridge-demo-2026`;
- tap **Try a sample chapter in Bangla** and generate.

### 4. Put the link in the submission
Replace the `⚠️ TODO` about deployment in [SUBMISSION.md](SUBMISSION.md) (section 9), and add the link to section 10.
Mention: "demo mode; the first visit may take up to a minute while the free server wakes up".

## Updating later
Every `git push origin main` redeploys automatically (about 5 minutes). Run the smoke test again afterwards.

## Troubleshooting

| Problem | Likely cause and fix |
|---|---|
| Build fails at `npm run install:all` | Look at the first `npm ERR!` line in Render's log. Usually a package-lock problem: run `npm run install:all` locally, commit the lock files, push. |
| Build fails at `tsc` | A TypeScript error. Run `npm run build` locally, fix it, push. |
| "Deploy failed": health check timed out | The server didn't start. Look for errors after `npm run start:hosted` in the log. |
| `JWT_SECRET is missing` in the log | The Blueprint wasn't used. In the service's **Environment** tab, add `JWT_SECRET` with a long random value. |
| Smoke test: "AI mode is DEMO" fails | `FORCE_DEMO_MODE` isn't `true` in the **Environment** tab. Fix it there; it redeploys. |
| Every visitor gets "Too many login attempts" | `TRUST_PROXY` isn't `1` in the **Environment** tab. |
| The page shows but logging in fails | Open the browser console (F12). Usually the server is still starting: wait a minute. |

## Known issue
`npm audit` reports 4 "high" advisories in `deepmerge-ts` and `effect`, which come in through the Prisma command-line tool. That tool runs only at build time and at database setup, never on visitor input. The suggested fix is a breaking major Prisma upgrade, so it was postponed until after the competition.
