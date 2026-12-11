DELETE BEFORE SUBMITTING

# Status
Phases 0–8 implemented. Backend: 89 passing tests at the last focused run; frontend: 27 passing tests. Both production builds have run successfully once; final verification is still pending. Browser journeys and accessibility are currently being checked in four display modes. No deployment exists.

Next steps: finish browser accessibility fixes, regenerate real screenshots, finish README and this document, run npm run verify, check Git messages and save a Git bundle. Never claim hosted CI or deployment has run until there is evidence.

# Decisions made without asking
- The supplied workspace had no Git repository and no files. Initialized a fresh main branch.
- Git author is OpenAI Codex, because no human Git identity was configured. Every commit includes factual AI attribution and the requested co-author trailer, with two blank lines before it. History will not be rewritten.
- Brand is BOOK-YOUR-SHOW; Mela (Hindi for a gathering) is its design concept, addressing the README wording.
- Use Node 22+; Prisma 6 for the explicit pooled URL/directUrl configuration. PostgreSQL 17 in Docker/CI.
- System package installation is unavailable. Trying a real PostgreSQL binary supplied by embedded-postgres for local verification; this is not an in-memory substitute.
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
