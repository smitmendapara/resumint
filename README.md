# Resumint — Resume Scanner & Score Analyzer

A free, private, no-sign-up web app that analyzes a PDF resume and returns a
transparent, deterministic score with actionable recommendations.

> **Privacy first:** resumes are processed in memory on the server and never
> persisted. No resume content is sent to any external AI provider.

## Tech stack

| Concern    | Choice                                   |
| ---------- | ---------------------------------------- |
| Framework  | Next.js 16 (App Router) + TypeScript     |
| Styling    | Tailwind CSS v4                          |
| Components | shadcn/ui (`radix-nova` style) + Lucide  |
| PDF parse  | Node-compatible PDF text extraction (Phase 3) |
| Scoring    | Deterministic, rule-based engine (Phase 4) |
| Tests      | Vitest                                    |

## Getting started

```bash
npm install
cp .env.example .env.local   # optional — no secrets required for the MVP
npm run dev
```

Open http://localhost:3000.

## Scripts

| Script              | Purpose                          |
| ------------------- | -------------------------------- |
| `npm run dev`       | Start the dev server             |
| `npm run build`     | Production build                 |
| `npm start`         | Run the production build         |
| `npm run lint`      | ESLint                           |
| `npm run typecheck` | TypeScript (no emit)             |
| `npm test`          | Run unit tests once (Vitest)     |
| `npm run test:watch`| Watch-mode tests                 |

## Architecture

```
src/
  app/
    layout.tsx          # root layout: fonts, theme, providers, toaster
    page.tsx            # landing page (full version in Phase 7)
    globals.css         # Tailwind v4 theme + design tokens
  components/
    ui/                 # shadcn/ui primitives
    layout/             # header, footer, container, brand
    theme-provider.tsx
  lib/
    config/
      constants.ts         # file limits, scan stages, app copy
      scoring-weights.ts   # configurable scoring weights + bands
    parsing/            # PDF parsing + extraction (Phase 3)
    scoring/            # deterministic scoring engine (Phase 4)
    utils.ts            # cn() helper
  types/
    analysis.ts         # core domain types (parse → score → result)
```

### Data flow

```
PDF bytes
  → ParsedResume    (Phase 3)  raw text + sections + extracted content + ATS signals
  → ScoreResult     (Phase 4)  category scores + strengths + issues + recommendations
  → AnalysisResult  (Phase 5)  combined payload returned to the results UI
```

### Design principles

- **UI is separate from business logic.** Parsing and scoring live in `lib/`
  with no React dependencies and are independently unit-testable.
- **Scoring is deterministic and transparent.** No AI is used to compute scores;
  every category has its own logic and a plain-language explanation. Weights are
  configurable in `lib/config/scoring-weights.ts`.
- **Never invent data.** Extraction confidence is tracked per field; anything not
  confidently extracted is flagged, never fabricated.

### Scoring weights (total = 100)

| Category            | Points |
| ------------------- | -----: |
| Contact information | 5      |
| Resume structure    | 10     |
| ATS readability     | 15     |
| Professional summary| 10     |
| Work experience     | 25     |
| Skills              | 15     |
| Projects            | 10     |
| Education           | 5      |
| Achievements        | 5      |

> Score labels (Excellent / Good / Needs Improvement / Weak / Poor) are product
> labels, **not** validated hiring benchmarks, and are never presented as a
> prediction of interview or hiring probability.

## Build roadmap

- [x] **Phase 1** — Foundation: scaffold, design system, types, config, tests
- [x] **Phase 2** — Upload + shared client/server validation
- [x] **Phase 3** — PDF parsing & extraction engine (`unpdf`, section detection, content extraction, ATS heuristics)
- [x] **Phase 4** — Deterministic scoring engine (9 weighted analyzers, profile-aware, fully tested)
- [x] **Phase 5** — Scan API (`/api/scan`) + real stage-based SSE progress + rate limiting + server validation
- [x] **Phase 6** — Results page (score ring, category scores, strengths, severity-ranked issues, recommendations with before/after, content overview, ATS report; responsive)
- [x] **Phase 7** — Landing page & polish (hero, how-it-works, features, FAQ, footer, `/privacy`, light/dark theme toggle, responsive)
- [x] **Phase 8** — QA sweep + Vercel deployment docs (`vercel.json` region, env vars, DB setup)
- [x] **Phase 9** — Persistence & dedup: SHA-256 content addressing, Neon (JSON only), in-memory fallback, engine-version invalidation, 90-day retention
- [x] **Phase 10** — Job description matching (client-side skill matcher, separate relevance score, matched/partial/missing + recommendations)

> **Caching & dedup (Phase 9):** a SHA-256 hash of the uploaded bytes is computed
> server-side and used as a content fingerprint. Identical re-uploads return the
> cached analysis instantly. Only the analysis JSON is stored (keyed by hash,
> with an `engine_version`); results are auto-deleted 90 days after last access.
> This replaces the original "never persist" stance — the privacy copy reflects it.

## Database (optional — result caching)

The app runs fine with no database (caching falls back to in-memory). To enable
persistent dedup/caching:

1. Create a **Neon** project (serverless Postgres). Pick the region closest to
   where your app's functions run.
2. Create the schema **once as the database owner** (e.g. in the Neon SQL
   Editor) by running [`db/schema.sql`](db/schema.sql). It creates the `analyses`
   table and grants row-level access to your application role.
3. Put the app role's pooled connection string in `.env.local`:
   ```bash
   DATABASE_URL=postgresql://USER:PASSWORD@ep-xxx-pooler.REGION.aws.neon.tech/DBNAME?sslmode=require
   ```

Only the analysis **result** (JSON) is stored, keyed by a SHA-256 of the file
bytes — never the raw PDF. Rows are deleted 90 days after last access.

## Deployment (Vercel)

The app deploys to Vercel with zero config changes. The `/api/scan` route runs
on the Node.js serverless runtime (required by `unpdf`) and streams SSE, both of
which Vercel supports.

### 1. Push to GitHub

```bash
git add -A && git commit -m "Resumint"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

### 2. Import into Vercel

- Go to vercel.com → **Add New… → Project** → import the repo.
- Framework preset: **Next.js** (auto-detected). Build command and output are
  auto-configured — leave defaults.

### 3. Set environment variables (Project → Settings → Environment Variables)

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Recommended | Neon pooled connection string (app role). Enables persistent caching. Omit to run with in-memory caching. |
| `RATE_LIMIT_MAX` | Optional | Default `10`. |
| `RATE_LIMIT_WINDOW_SECONDS` | Optional | Default `60`. |
| `NEXT_PUBLIC_APP_URL` | Optional | Your production URL, for metadata. |

Add `DATABASE_URL` to **Production** (and Preview, if you want caching there).

### 4. Region

[`vercel.json`](vercel.json) pins serverless functions to **`sin1` (Singapore)**
to sit next to the Singapore Neon database. Change this if you deploy the DB
elsewhere — keep the function region and the Neon region the same.

### 5. Database

Run [`db/schema.sql`](db/schema.sql) once against your production Neon database
(as the owner) before the first real scan. See the **Database** section above.

### Known limitation

The rate limiter is **in-memory**, so limits are enforced per serverless
instance rather than globally. For strict global limiting, swap `checkRateLimit`
in `src/lib/rate-limit.ts` for a shared store such as Upstash Redis.

### Other hosts

Any Node-compatible host works (the scan route needs the Node runtime, not
edge). Run `npm run build` then `npm start`.
