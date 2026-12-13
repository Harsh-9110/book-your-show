# BOOK-YOUR-SHOW

**Good plans start here.** A full-stack event ticket booking kata for college concerts, conferences, sports, theatre and festivals.

**Mela** means a gathering or fair. It is the design idea behind BOOK-YOUR-SHOW: make finding a campus event and booking a ticket feel welcoming, quick and clear. This is a working educational booking system. It does not collect payments.

**Live demo:** https://book-your-show-gilt.vercel.app/ · **API:** https://book-your-show-oqqg.onrender.com/api/health

Login Credentials:-
Admin:     Userid- admin@example.com    ;    Password- Harsh@trivedi0911
User:      UserId- student@example.com  ;    Password- Student@example123

## A look inside

These are screenshots of the running React app connected to the Express API and real PostgreSQL, captured by Playwright. They are not mockups.

![Event discovery](docs/screenshots/desktop-light-explore.png)

| Mobile, dark mode                                                       | Digital ticket                                                               |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| ![Mobile booking sheet](docs/screenshots/mobile-dark-booking-sheet.png) | ![Digital ticket with QR](docs/screenshots/desktop-light-digital-ticket.png) |



[All screenshots](docs/screenshots) include landing, login, discovery, booking, digital ticket, booking history, smart search and admin pages in desktop/mobile and light/dark modes.

## Features

- Student registration and sign-in; one-hour JWTs; administrator-only event management.
- Protected upcoming-event discovery, combined name/venue/category/date/price filters, pagination and sorting.
- Normalized unique event codes, immutable booking-time prices, strict whole-ticket validation and owner-only cancellation before an event starts.
- **Concurrency safety:** a conditional PostgreSQL update reserves seats in a transaction. The integration race sends 20 simultaneous requests for five seats: exactly five succeed. Competing cancellations restore seats once.
- **Retry-safe bookings:** a stable request key returns the original booking on repeat requests, including concurrent retries for the last seat.
- **Admin check-in:** scan a ticket QR with a camera or enter its reference to check in the whole booking once; cancelled and already-used tickets are rejected.
- **Directions:** events with a complete address link to Google Maps.
- **Safe smart search:** Ctrl/Cmd+K opens a natural-language search. Gemini can suggest validated filters only; failures fall back to keyword search with an explicit notice. Remove filter chips before applying them.
- Ticket-stub cards, category artwork drawn in code, seat bars, low-availability labels, booking sheet, reference QR and `.ics` download.
- Light/dark mode follows the system until manually selected. Locally bundled fonts, reduced-motion support, focus containment, inert modal backgrounds and phone bottom navigation.
- Admin create/edit/delete/add-seats forms, confirmation dialogs and actual confirmed-booking statistics.
- Skeletons, empty states, inline validation, notifications and a calm banner while a free server wakes up.

With credentials entered, the ordinary path is three clicks: **Sign in → Book → Confirm booking**. There is no seat-map selection; you choose a ticket count.

## Architecture

```mermaid
flowchart TD
  Browser["React SPA"] --> API["Express routes and controllers"]
  API --> Services["Business services"]
  Services --> Repos["Repository interfaces"]
  Repos --> Prisma["Prisma adapters"]
  Prisma --> PG["PostgreSQL"]
  Clock["Injected Clock"] --> Services
  Services --> AI["AiClient interface"]
  AI --> Gemini["Google GenAI adapter"]
```

Controllers translate HTTP input/output. Services own validation, permissions related to bookings, prices and event-time rules. Repositories perform database operations. Routes authenticate tokens and enforce admin access. `createApp` composes the dependencies; tests inject a fake Clock or AiClient.

Money uses integer **paise** in PostgreSQL. Booking totals use `BigInt`; responses convert bounded amounts to rupees. Dates use PostgreSQL `timestamptz` and API UTC timestamps. The UI displays event times in **Asia/Kolkata**; admin date entry uses the administrator's local timezone and converts to UTC.

### Stack

| Area         | Technology                                                       |
| ------------ | ---------------------------------------------------------------- |
| API          | Node.js, TypeScript, Express 5, Zod, bcryptjs, jsonwebtoken      |
| Data         | PostgreSQL, Prisma 6, versioned SQL migrations                   |
| Security     | helmet, CORS allow-list, express-rate-limit                      |
| AI           | Official `@google/genai` SDK; configurable Flash-Lite model      |
| Frontend     | React, Vite, TypeScript, Tailwind CSS 4, React Router            |
| Interaction  | TanStack Query, Framer Motion, qrcode.react, Lucide              |
| Typography   | Bundled `@fontsource` DM Sans and Fraunces                       |
| Verification | Jest, Supertest, Vitest, Testing Library, Playwright, axe        |
| Workflow     | ESLint, Prettier, Husky, lint-staged, commitlint, GitHub Actions |

## Run locally

Use **Node 24** (the verified version is in `.node-version`), npm and Git. Node 22 is also accepted by the package manifest, but the final local run used Node 24. Commands below use Bash; Windows users can use Git Bash and Docker Desktop.

### 1. Get the code and dependencies

```bash
# If you received the Git bundle, this preserves the entire history:
git clone book-your-show.bundle book-your-show
cd book-your-show
npm ci
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
npx prisma generate --schema backend/prisma/schema.prisma
```

If using GitHub, clone your actual repository URL instead of the bundle. Do not copy a source-only ZIP into a fresh Git history: the TDD commits are part of the submission.

Set a random JWT secret in `backend/.env`; this command prints a suitable value:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 2A. PostgreSQL with Docker

```bash
docker compose up -d
npm run db:migrate
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/book_your_show_test DIRECT_URL=postgresql://postgres:postgres@localhost:5433/book_your_show_test npm run db:migrate
npm run seed
```

Docker starts the development database on **5432** and a separate disposable test database on **5433**. If either server is still starting, wait for it to become healthy and rerun migrations. The test container uses temporary storage; migrate it again after recreating the container.

### 2B. PostgreSQL without Docker

A development-only launcher is included. It runs an actual PostgreSQL binary with disk-backed files in `.pgdata`; it is not an in-memory database. This route was used for local verification (PostgreSQL 18.1). Docker and CI use PostgreSQL 17.

In terminal 1:

```bash
npm run db:local
```

Set these lines in `backend/.env` (both development and test databases are on port 5433 in this mode):

```dotenv
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/book_your_show
DIRECT_URL=postgresql://postgres:postgres@localhost:5433/book_your_show
```

In terminal 2:

```bash
npm run db:migrate
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/book_your_show_test DIRECT_URL=postgresql://postgres:postgres@localhost:5433/book_your_show_test npm run db:migrate
npm run seed
```

You may instead use an installed PostgreSQL server: create `book_your_show` and `book_your_show_test`, then set the connection URLs to its actual port and credentials. For a different test URL, export `TEST_DATABASE_URL` or put it in `backend/.env.test`. The database name **must end in `_test`**; the suite intentionally truncates test tables before every test. Never use a database containing important data.

In PowerShell, set migration variables using `$env:DATABASE_URL='...'` and `$env:DIRECT_URL='...'`, run the command, then remove the overrides with `Remove-Item Env:DATABASE_URL` and `Remove-Item Env:DIRECT_URL`. Keep test URLs separate from development URLs.

### 3. Start the API and frontend

In separate terminals at the repository root:

```bash
npm run dev -w backend
npm run dev -w frontend
```

Open **http://localhost:5173**. API health: **http://localhost:3001/api/health**. Swagger UI: **http://localhost:3001/api/docs/**.

The seed uses the credentials in `backend/.env`. The example student is `student@example.com` / `StudentDemo123!`; the example admin password is `ReplaceAdmin123!`. Replace admin credentials before deployment. Re-running the seed does not overwrite existing passwords or roles. It refreshes stale demo event dates only when those events have no booking history.

### Environment variables

| Variable                        | Where                               | Meaning                                                             |
| ------------------------------- | ----------------------------------- | ------------------------------------------------------------------- |
| `DATABASE_URL`                  | Backend                             | App database URL; use Neon's pooled URL when hosted                 |
| `DIRECT_URL`                    | Backend                             | Direct database URL for Prisma migrations                           |
| `TEST_DATABASE_URL`             | Test process or `backend/.env.test` | Dedicated test database, default localhost:5433/book_your_show_test |
| `JWT_SECRET`                    | Backend                             | Random secret of at least 32 characters                             |
| `CORS_ORIGINS`                  | Backend                             | Comma-separated exact browser origins, without trailing slashes     |
| `PORT`                          | Backend                             | Local default 3001; Render supplies its own port                    |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Seed                                | Admin credentials; no admin self-registration exists                |
| `DEMO_EMAIL`, `DEMO_PASSWORD`   | Seed                                | Demo student credentials                                            |
| `GEMINI_API_KEY`                | Backend, optional                   | Leave blank to exercise the honest keyword fallback                 |
| `GEMINI_MODEL`                  | Backend                             | Default `gemini-3.5-flash-lite`; check your account's model access  |
| `VITE_API_URL`                  | Frontend build                      | API origin **including `/api`**, without a trailing slash           |

Passwords need 8–72 characters, lowercase, uppercase and a number, and must fit bcrypt's 72 UTF-8-byte limit. Never put database URLs, JWT secrets or Gemini keys in `VITE_` variables: frontend variables are public.

## API reference

All `/api/events` and booking routes require `Authorization: Bearer <token>`. `/search` and `/smart-search` are declared before dynamic event routes. Authentication, health and documentation are public.

| Method | Endpoint                         | Access / purpose                                |
| ------ | -------------------------------- | ----------------------------------------------- |
| POST   | `/api/auth/register`             | Public; create student                          |
| POST   | `/api/auth/login`                | Public; sign in                                 |
| GET    | `/api/events`                    | Token; upcoming events                          |
| GET    | `/api/events/search`             | Token; combined filters, pagination and sorting |
| GET    | `/api/events/smart-search?q=...` | Token; validated AI filters or keyword fallback |
| POST   | `/api/events`                    | Admin; create event                             |
| PUT    | `/api/events/:id`                | Admin; edit details, preserving seat inventory  |
| DELETE | `/api/events/:id`                | Admin; delete only without booking history      |
| POST   | `/api/events/:id/book`           | Token; `{ "tickets": 2 }`                       |
| POST   | `/api/bookings/check-in`         | Admin; `{ "reference": "BOOK-YOUR-SHOW:<id>" }` |
| POST   | `/api/events/:id/add-seats`      | Admin; `{ "seats": 50 }`                        |
| GET    | `/api/bookings/me`               | Token; own booking history                      |
| POST   | `/api/bookings/:id/cancel`       | Owner; cancel before start                      |
| GET    | `/api/events/admin/all`          | Admin; upcoming and past events                 |
| GET    | `/api/events/admin/stats`        | Admin; counts and confirmed booking value       |
| GET    | `/api/health`                    | Process health                                  |
| GET    | `/api/docs/`                     | Interactive OpenAPI reference                   |

Search parameters: `q` (name or venue), `name`, `venue`, `category`, `dateFrom`, `dateTo`, `minPrice`, `maxPrice`, `page`, `limit`, `sort=date|price|name`, `order=asc|desc`. Dates require an ISO timezone. Price bounds are rupees. Upcoming results exclude events starting at or before the injected current time. Defaults: page 1, limit 12; maximum limit 100. Admin listing defaults to 20.

Event codes are trimmed, uppercased and restricted to 3–20 letters/numbers/hyphens. Prices are ₹0–₹100,000 with at most two decimals; initial seats are 0–1,000,000; booking quantities and each add-seat operation are 1–1,000,000. The server is authoritative for availability and totals. Booking status values are `CONFIRMED` and `CANCELLED`.

New events can include a complete `address` for a Google Maps directions link. Existing events without an address do not show a link. Booking requests should send a stable `Idempotency-Key` header (16–128 letters, numbers, underscores or hyphens) across retries of the same event and ticket quantity. The first booking returns 201; a replay returns the original booking with 200. Reusing the key for different details returns 409. One QR represents the whole booking, and an admin check-in admits all tickets on it exactly once. Checked-in bookings cannot be cancelled.

Gemini fallback details are logged server-side as `Smart search fallback`; inspect the provider status and message in the backend logs before changing `GEMINI_MODEL` or credentials. The live provider error cannot be determined from this repository alone.

Errors share `{ "error": { "code": "...", "message": "..." } }`: 400 malformed JSON, 401 sign-in needed, 403 forbidden, 404 missing item, 409 state conflict, 422 invalid fields, 429 rate limit. Auth allows 30 requests per 15 minutes per IP; smart search allows 10 per minute per IP. The memory-based limiter is suitable for this single-instance demo; multiple API instances would need a shared rate-limit store.

See [docs/openapi.yaml](docs/openapi.yaml) for request and response schemas.

## Tests, evidence and TDD

With the test database running and migrated:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run report
# Or run the required checks together:
npm run verify
```

`npm run report` executes both suites, respects the backend coverage gate and writes [docs/TEST_REPORT.md](docs/TEST_REPORT.md) from actual JSON results. It exits unsuccessfully if either suite or coverage gate fails. The backend enforces **90% lines and branches**. The report contains the measured counts, coverage and timestamps; no passing CI badge or deployment is claimed without a real run.

Latest recorded suite run (**2026-12-12T00:42:17.877Z**): **89 backend tests and 30 frontend tests passed**, with no failures or skips. Backend measured coverage: **100% lines, 100% branches**, excluding the process bootstrap as explained in the report. Lint, typecheck and both builds also passed. [Final verification logs](docs/verification) include a clean dependency install and an empty-database migration/compiled-server smoke check. These are local results, not a hosted deployment claim.

For browser journeys and screenshots, first migrate/seed the **development** database. Set screenshot credentials to the actual seed values:

```bash
npx playwright install chromium
ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=ReplaceAdmin123! DEMO_EMAIL=student@example.com DEMO_PASSWORD=StudentDemo123! npm run screenshots
```

This starts both servers, performs real sign-ins/bookings/cancellations, checks accessibility and captures 32 viewport screenshots. It creates real cancelled booking history in your development database. Run against demo data, not a production database. `npm run test:e2e` runs the same checks without replacing screenshots. A supported local Chromium binary can be supplied through `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` if the normal download is unavailable. Browser report: [docs/results/browser.json](docs/results/browser.json). Automated checks do not constitute WCAG certification.

The Git history preserves test-first work, observed failures, passing implementations and refactors. Raw runs are in [docs/tdd](docs/tdd). [Development process notes](docs/DEVELOPMENT_PROCESS.md) disclose one mixed commit and explain failed attempts; the history has not been rewritten. Original, complete AI exports still need to be added to `prompts/` by Harsh.

## Free deployment: Neon + Render + Vercel

These instructions are prepared for deployment; **deployment has not been performed**. Use free plans within their current limits. Provider screens and limits can change.

1. **Push the complete Git history.** Create an empty GitHub repository, add it as `origin`, and push `main`. Review the GitHub Actions run. The workflow starts a PostgreSQL service, migrates it, lints, typechecks, runs coverage-gated suites, builds both workspaces and uploads coverage artifacts.
2. **Create a Neon Free Postgres project.** Choose a region near the Render service. In **Connect**, copy the pooled URL into `DATABASE_URL`, then turn pooling off and copy the direct URL into `DIRECT_URL`. Retain the SSL options supplied by Neon. The pooled hostname includes `-pooler`. [Neon recommends a direct connection for migrations](https://neon.com/docs/connect/connection-pooling).
3. **Create a Render Web Service** from the repository (or use `render.yaml` as a Blueprint). Choose the **Free** instance and Node runtime. Keep the root directory at the repository root. Build command: `npm ci && npx prisma generate --schema backend/prisma/schema.prisma && npm run build -w backend`. Start command: `npm start -w backend`. That script runs **`prisma migrate deploy` before `node dist/server.js`**. Health path: `/api/health`. Use Node 24 as configured.
4. **Set Render environment values:** both Neon URLs, a newly generated `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `DEMO_EMAIL`, `DEMO_PASSWORD`, and optional `GEMINI_API_KEY`. Set `GEMINI_MODEL=gemini-3.5-flash-lite`, or another supported model from your account. Keep these secrets out of Git. Temporarily leave `CORS_ORIGINS` empty while the frontend URL is unknown; the API can still be checked directly at its actual Render URL. Do not use wildcard CORS.
5. **Seed Neon once from your own machine.** Put the same Neon URLs and chosen seed credentials in your local, ignored `backend/.env`; run `npm run db:migrate` and `npm run seed`. This avoids requiring a paid Render shell. Restore your local development URLs afterwards. Do not run tests against Neon production. Re-seed only when wanted; already-booked event history is retained.
6. **Import the same repository into Vercel** on a plan eligible for your personal assessment. Choose Vite, root directory **`frontend`**, and enable inclusion of files outside that root so npm can access the workspace lockfile. Set install command **`cd .. && npm ci`**, build command **`npm run build`**, output **`dist`**, and `VITE_API_URL=https://YOUR-ACTUAL-RENDER-HOST/api`. `frontend/vercel.json` rewrites SPA routes to `index.html`. Follow [Vercel's monorepo instructions](https://vercel.com/docs/monorepos) if the dashboard changes.
7. **Complete CORS.** Copy the exact production Vercel origin into Render's `CORS_ORIGINS`, e.g. `https://YOUR-ACTUAL-PROJECT.vercel.app`. Redeploy/restart the backend after changing it. For a custom domain, add that exact origin too, separated by a comma. Preview URLs are not automatically trusted. Redeploy Vercel whenever its build-time API URL changes.
8. **Verify the real deployment:** health returns `{"status":"ok"}`; a student can sign in and book; cancellation restores seats; admin controls work; an unauthorized request to `/api/events` gets 401; unknown CORS origins receive no allow-origin header; smart search either works or clearly reports fallback. After deploying these changes, also verify duplicate booking requests, check-in and directions on the live app.

**Free-tier caveats:** [Render Free web services](https://render.com/docs/free) sleep after about 15 idle minutes and take about a minute to wake. Do **not** use Render's free Postgres for this submission: it expires after about 30 days. [Neon suspends idle compute and wakes automatically](https://neon.com/docs/introduction/scale-to-zero). Quotas still apply. These plans are appropriate for a demonstration, not a promise of production uptime. The UI waits with a wake-up banner and eventually offers retry if the server remains unavailable.

Google's current [Flash-Lite model page](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite) and [pricing](https://aistudio.google.com/docs/pricing) list a free tier, subject to account eligibility and quotas. The model is configurable. No live Gemini request has been verified in this workspace; the SDK adapter and fallback are tested with fakes. Free-tier queries may be used by Google to improve its products; the search UI tells users to leave personal information out.

## Design decisions

- Reserve seats with one conditional update in a transaction; never trust a count read earlier by the UI.
- Keep booking-time prices even if the admin later changes event prices.
- Preserve inventory during PUT edits, including stale admin forms; use the separate add-seats endpoint.
- Keep events with any booking history, including cancelled bookings, to avoid destroying audit records.
- Keep JWTs in memory. A full browser refresh requires sign-in again; tokens are not stored in localStorage. Only theme preference is persisted there.
- Calendar entries use a documented two-hour estimate because the assignment supplies no event end time. QR codes contain references only, not a gate-verification credential.
- Relative seed dates keep unbooked demos fresh on reseed. Existing booked events are never silently rescheduled.
- Original CSS/SVG/text artwork avoids remote images; fonts are bundled. The app is a demo and never claims that a payment was collected.

## My AI Usage

**Tools used:** OpenAI Codex in ChatGPT Work Mode assisted with this assessment. Google Gemini is the application's optional search provider; it was not used as an authoring assistant in this session.

**How AI was used:** Codex generated original tests and application code, ran commands against real PostgreSQL, inspected actual failures, implemented fixes, configured CI and deployment files, checked official provider documentation, wrote factual documentation, and captured/inspected browser screenshots. Backend AI tests use fakes. Codex also identified and fixed the demonstrated overselling race, Unicode password byte-limit issue and browser accessibility failures. Each commit includes the requested Codex co-author trailer and an AI contribution line. The public process notes disclose the mixed digital-ticket commit; no results or history were fabricated or rewritten.

**Session history:** TODO(Harsh): export every complete, unedited Codex/AI conversation into `prompts/` using the tool's original export format, or provide public share links. The short README in that folder is not a substitute for the required transcripts.

**Personal reflection:** TODO(Harsh): write this in your own words
