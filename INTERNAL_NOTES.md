DELETE BEFORE SUBMITTING

# Status

Phases 0–10 are implemented and locally verified. The final clean-install run passed lint, TypeScript checks, all 89 backend tests, all 30 frontend tests and both production builds. Measured backend coverage was 100% lines and branches; frontend coverage was 91.74% lines and 85.63% branches. Four real Chromium journeys passed, with 32 screenshots and 32 automated accessibility page checks reporting no violations. See docs/TEST_REPORT.md for actual timestamps, source revision and measurement scope.

All three migrations applied to an empty release-check database. The seed created its demo data, and the compiled production server passed health, authentication protection, login, event listing and Swagger checks. Raw final logs are in docs/verification. No hosted deployment or GitHub Actions run exists. No live Gemini inference was attempted. The mixed commit described below is a real deviation from the requested test-only/implementation-only commit discipline; do not describe the process as perfect.

Implementation is complete. The exact next step for Harsh is to clone the supplied Git bundle, review README.md and docs/TEST_REPORT.md, export the complete original AI sessions into prompts/, write the personal reflection, and push the full history to a new GitHub repository. Follow the deployment guide, verify the live application, paste its actual URL, and remove this file from the submission checkout. Do not squash or rewrite the history.

# Decisions made without asking

- The supplied workspace had no Git repository and no files. Initialized a fresh main branch.
- Git author is OpenAI Codex, because no human Git identity was configured. Every commit includes factual AI attribution and the requested co-author trailer, with two blank lines before it. History will not be rewritten.
- Brand is BOOK-YOUR-SHOW; Mela (Hindi for a gathering) is its design concept, addressing the README wording.
- Use Node 24 (22–24 supported); Prisma 6 for the explicit pooled URL/directUrl configuration. PostgreSQL 17 in Docker/CI.
- System package installation is unavailable. Used a real PostgreSQL binary supplied by embedded-postgres for local verification; this is not an in-memory substitute.
- Auth tokens will stay in memory (sign in again after refresh), avoiding persistent browser token storage.
- Tests use a dedicated database; never point TEST_DATABASE_URL at a database containing important data.
- Local commits use scripts/commit.sh to preserve exact message spacing and deliberately permit failing test commits. Final lint/typecheck/test/build remain mandatory; ordinary user commits use Husky.

# Final checklist

- Export ALL Codex session logs unedited into prompts/.
- Write your personal AI reflection.
- Run the screenshot script (or review the real captured screenshots if present).
- Deploy on Neon, Render and Vercel; paste the live link.
- Delete INTERNAL_NOTES.md before submitting.

## Process issue to disclose honestly

Commit 2bdd54d (test: require cancellable booking history and confirmation dialogs) also contains the digital-ticket implementation, whose tests had already been committed in 7fa570c. A shell command continued after a failed visibility assertion and produced this mixed test/implementation commit. The follow-up 3c79154 fixed initial visibility and passed all frontend tests. History was not amended, squashed or rewritten. Do not call the history a perfectly alternating Red–Green sequence. The file docs/tdd/30-digital-ticket-green.txt records an attempted green run that failed; its contents are the real failure, and it is retained as evidence. Later passing output is in 31-my-bookings-ui-green.txt.

## Additional environment decisions

- Shell commands run in separate network namespaces here. The local Postgres wrapper launches commands in the same namespace as the real database; this is why it accepts a child command.
- tsx CLI tried to create a forbidden Unix socket. The project uses node --import tsx for the seed and server, which executes the same TypeScript without that CLI socket.
- Playwright browser CDN downloads were denied and the system Chromium launcher had no binary. A temporary @sparticuz/chromium binary from npm allowed real browser execution. It is not application code and is not bundled into the repository. PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH supports a local browser override; ordinary machines can use npx playwright install chromium.
- Browser tests bind Vite to 127.0.0.1 because wildcard host enumeration was unavailable in this environment.
- Gemini 3.5 Flash-Lite is the default, verified against Google's current model and pricing docs. 2.5 Flash-Lite is restricted for new projects according to current docs. GEMINI_MODEL remains configurable. No live Gemini inference was run; no key was provided.

## Technology choices, in everyday language

| Choice                                              | Why it fits this code                                                                               | Alternative considered and not used                                                                                  |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Node.js 24 and TypeScript                           | One language across the app; types catch mismatched API shapes before a user clicks.                | Python was allowed by the assessment, but the requested stack is TypeScript.                                         |
| Express 5                                           | A small HTTP layer keeps the business rules visible for an interview.                               | NestJS would add framework concepts this kata does not need.                                                         |
| PostgreSQL                                          | Transactions and conditional updates protect the last seats, like a single reliable booking ledger. | SQLite is valid for the assignment but would not demonstrate this PostgreSQL concurrency design.                     |
| Prisma 6                                            | Typed database access and checked-in migrations; explicit pooled and direct connection URLs.        | Raw SQL everywhere adds repetitive mapping; Prisma's conditional update already expresses the reservation correctly. |
| Zod                                                 | Checks untrusted requests and AI responses at runtime, like checking tickets at the entrance.       | TypeScript alone disappears at runtime and cannot validate incoming JSON.                                            |
| bcryptjs and jsonwebtoken                           | Password hashing and short-lived signed tokens with standard libraries.                             | Plain passwords and homemade cryptography are unsuitable; a managed auth provider would hide kata behavior.          |
| Helmet, CORS allow-list, express-rate-limit         | Sensible HTTP headers, explicit browser origins and bounded auth/search traffic.                    | Wildcard CORS and unlimited requests would weaken the demo.                                                          |
| React and Vite                                      | Component-based pages with a quick development server and a static production build.                | Next.js server rendering is unnecessary for this authenticated SPA.                                                  |
| Tailwind CSS plus original component CSS            | Tailwind is required; shared tokens and component CSS make the ticket design coherent.              | A ready-made UI template would reduce originality and obscure the design work.                                       |
| React Router                                        | Explicit landing, auth, explore, bookings and admin routes.                                         | Handwritten URL state would duplicate routing behavior.                                                              |
| TanStack Query                                      | Coordinates loading, retries and cache invalidation after bookings.                                 | Repeating fetch effects in each page makes stale seats easier to show.                                               |
| Framer Motion                                       | Subtle transitions, with reduced-motion support.                                                    | Large animation effects would make booking slower and less accessible.                                               |
| qrcode.react                                        | Produces the real booking-reference QR in the browser.                                              | A remote QR image service would expose the reference and add a network dependency.                                   |
| Fontsource DM Sans and Fraunces                     | Readable body type and distinctive headings without external font requests.                         | Google Fonts CDN requests would conflict with the local-font requirement.                                            |
| Google GenAI SDK                                    | Official adapter for the requested Gemini integration; model is configurable.                       | Direct ad hoc HTTP calls would duplicate SDK transport behavior.                                                     |
| Jest and Supertest                                  | HTTP integration tests exercise the actual Express application against Postgres.                    | Repository mocks alone could miss transaction and uniqueness bugs.                                                   |
| Vitest and Testing Library                          | Test what a student can see and do in React.                                                        | Snapshot-only tests would not prove booking or cancellation interaction.                                             |
| Playwright and axe                                  | Actual desktop/mobile browser journeys, screenshots and automated accessibility checks.             | Invented screenshots or design mockups would not prove the running product.                                          |
| ESLint, Prettier, Husky, lint-staged and commitlint | Consistent code and ordinary commit checks.                                                         | Manual style checking is easy to forget. The TDD helper deliberately permits red commits.                            |
| GitHub Actions with Postgres                        | Makes the same verification repeatable after pushing.                                               | A badge without a real configured workflow would prove nothing.                                                      |
| Neon, Render and Vercel configuration               | Separates a durable managed database, Node API and static frontend using free-plan options.         | Render's expiring free Postgres is unsuitable for keeping the demonstration available.                               |
| Docker Compose                                      | Repeatable local development/test Postgres services.                                                | Requiring everyone to manually install Postgres would make setup harder; the real-binary launcher is also available. |

## What makes this submission distinctive

The repository keeps observed failures, including an overselling race, rather than adding a test suite only at the end. The concurrency test checks the actual database and many simultaneous HTTP requests. Safe AI search is deliberately limited to suggesting filters and has a visible fallback. The product includes real ticket references, calendar downloads, usable mobile screens, keyboard dialogs, two themes and locally bundled fonts. CI is configured with a real database. The report and screenshots come from executed commands. The process mistake described above is disclosed instead of rewritten away.

## The concurrency fix, explained simply

Imagine five chairs remain in a college auditorium. If twenty volunteers each look at the same old list, many can tell their friends a chair is available. Reading first and subtracting later has that problem. The fixed repository asks the one official desk to subtract a chair only if a chair is still available, in one database operation. PostgreSQL coordinates competing updates to that row. The transaction also writes the booking receipt: either both steps finish or neither does. In the test, exactly five of twenty requests succeed and the remaining fifteen receive a conflict. Cancellation similarly marks one receipt cancelled and returns its chairs in the same transaction; a second cancellation cannot return the chairs again.

## Further decisions made without asking

- Follow the supplied phase order and preserve actual dates, including failed attempts. No commit amendment or history rewrite was used.
- Pin the local Node version to 24.24.0 and permit Node 22–24 in package engines. PostgreSQL 18.1 was locally exercised; Docker/CI use 17.
- Use BOOK-YOUR-SHOW as the visible brand and Mela as the gathering-inspired design concept.
- Offer five exact categories: concert, conference, sports, theatre and festival.
- Store event/unit prices in integer paise and booking totals in PostgreSQL bigint. Return bounded rupee numbers in JSON. Cap prices at ₹100,000 and a single ticket/add-seat quantity at 1,000,000.
- Include timestamps with a timezone, store UTC, show event dates in India time. Admin date inputs use the administrator's local timezone before conversion.
- Treat the exact event start instant as already started. Fake clocks make boundary tests deterministic.
- Preserve seat inventory during detail edits. A stale edit form cannot undo another student's reservation; adding seats has a dedicated endpoint.
- Refuse deletion of an event with any booking history, even cancelled history, rather than erase receipts.
- Count only confirmed bookings in the admin tickets/revenue strip. Revenue means booking value, not collected money: no payment service exists.
- Use a strict registration schema, so clients cannot submit an admin role. Seeds create the initial admin; existing users' roles and passwords are not overwritten on reseed.
- Check passwords by UTF-8 bytes as well as characters because bcrypt uses only the first 72 bytes.
- Keep auth tokens only in memory; refreshing requires another sign-in. Store only theme preference in localStorage. No refresh-token or password-reset service is implied.
- Use 30 auth requests per 15 minutes and 10 smart searches per minute per IP. The memory limiter assumes one API instance; multiple instances need shared storage.
- Use one trusted proxy hop for the Render-facing demo. Different infrastructure should review this setting before deployment.
- Limit AI text to 200 characters, use a 15-second provider timeout (the live model rejected 8 seconds), validate only allowed filters and give the model no action tools. Failed or empty structured output falls back to the same keyword search path.
- Keep optional Gemini credentials absent during tests and local screenshot runs. Actual Google model access and quotas remain unverified for the user's account.
- Show a server wake banner after five seconds, with a final request timeout after 75 seconds. An expired API token returns the user to sign-in.
- Estimate calendar duration as two hours because the assignment supplies no end time. QR contents are booking references; there is no admission scanner or anti-fraud credential.
- Generate 20 demo events relative to seed time. Refresh dates only for unbooked stale events, preserving booked history.
- Add admin list/stats endpoints so management can include past events while the public protected list remains upcoming-only.
- Use 12 events per discovery page and 20 per admin page; support up to 100 per API page.
- Capture viewport screenshots in four display modes and check eight pages per mode. Browser tests create and cancel real demo bookings; never run them against production data.
- Automated axe checks are evidence for supported rules, not a claim of full WCAG certification. Manual assistive-technology testing remains valuable.
- Serve process health at /api/health; it does not promise that every dependency is healthy.
- Produce a Git bundle for handoff because no GitHub remote or deployment accounts were connected. The bundle preserves the complete history.
- Do not fabricate original prompt transcripts or Harsh's personal reflection. Those remain explicitly assigned to Harsh.

## 25 interview questions about this code

1. **What does the application do?** Students find upcoming events, reserve a ticket count and cancel before the start. Admins manage events and capacity.
2. **Where are the business rules?** In services. Controllers handle HTTP translation; repositories handle database operations.
3. **How does this use dependency inversion?** Services accept repository interfaces, a Clock or an AiClient; they do not need to construct Prisma or Gemini themselves.
4. **Why inject a Clock?** A test can set the exact start instant without waiting or depending on today's date.
5. **What was the concurrency bug?** Several requests read available seats before any finished subtracting, so the old approach accepted too many bookings.
6. **What fixed overselling?** A conditional update inside a transaction requires seatsAvailable to be at least the requested count before decrementing.
7. **How did you prove that fix?** Twenty concurrent real HTTP requests compete for five seats. The test expects five successes, fifteen conflicts and zero remaining seats.
8. **Why use a transaction for a booking?** Seat subtraction and receipt creation must succeed together; a failure rolls both back.
9. **How is double cancellation prevented?** The transaction conditionally changes only a confirmed booking, then returns seats once. A race test checks competing cancellations.
10. **Why integer paise?** Decimal floating-point arithmetic can introduce rounding surprises. Integer minor units make price multiplication exact within the documented bounds.
11. **Why save the unit price on a booking?** An admin price edit must not change what an earlier customer booked for.
12. **Why both a service uniqueness check and a database constraint?** The service gives a clear early error, while the unique constraint catches two simultaneous attempts.
13. **How are passwords protected?** bcryptjs hashes them; login compares the hash. Validation also enforces bcrypt's 72-byte input boundary.
14. **Can someone register as admin?** No. The strict schema rejects extra role fields; admin accounts are created by the seed from environment settings.
15. **Where does the browser keep its token?** In memory. This avoids persistent token storage but means refresh requires signing in again.
16. **Does CORS replace authentication?** No. CORS controls browser access to responses; every event/booking endpoint independently checks its token.
17. **What can Gemini change?** Nothing. It proposes filters; Zod validates them and the ordinary search service runs them. There are no booking or mutation tools.
18. **What happens if Gemini fails?** The service performs keyword search and tells the frontend that fallback was used. Tests fake these failures.
19. **Why are /search and /smart-search ordered before dynamic event routes?** Static paths must not be interpreted as event identifiers when route shapes overlap.
20. **How do tests protect real data?** Backend tests require a dedicated database name ending in _test and reset its tables; production URLs must never be supplied there.
21. **How does the UI avoid stale availability?** It invalidates event/booking queries after mutations, but the database still makes the final decision during booking.
22. **What accessibility work is present?** Labels, visible focus, keyboard dialog containment, inert backgrounds, reduced-motion behavior and actual axe checks across desktop/mobile themes.
23. **How would you scale this?** Keep database transactions, add a shared rate-limit store, plan connection limits, add operational monitoring and evaluate idempotency for retried booking submissions.
24. **What did AI do, and what should you personally explain?** Codex authored tests, implementation and factual documentation and executed verification. Harsh should understand these choices and write his own reflection without claiming manual work he did not perform.
25. **What remains beyond this kata?** Hosted deployment verification, real account-specific Gemini access, payments, admission verification, password recovery, monitoring and a full manual accessibility audit are not claimed.

Deleting this file from the final checkout does not erase older Git versions. It contains no live credentials; preserve the TDD history instead of rewriting commits to hide the notes.

- Final discovery regressions keep removed filters out of form fields and retain India calendar dates when combining filters.
