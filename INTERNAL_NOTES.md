DELETE BEFORE SUBMITTING

# Status
Phase 0 in progress. No feature is claimed complete yet. No deployment exists.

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
