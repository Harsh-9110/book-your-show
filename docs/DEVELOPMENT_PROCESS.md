# Development process and provenance

This was a fresh, empty workspace. Git was initialized for this assignment; no earlier assessment repository or source implementation was copied. Commit dates were not changed. Every commit has a factual AI contribution line and the requested Codex co-author trailer, preceded by two blank lines.

The history preserves failing tests before implementations, with focused green runs and refactoring commits. Some early tests fail because their new module/interface does not exist yet; later tests usually fail on observable HTTP or UI behavior. A filename ending in `-green.txt` describes an attempted green run, not a guarantee of success: inspect its exit/results. Final verified results are generated in TEST_REPORT.md.

Examples of actual test-first work:

- `32e095b` expects registration to return 201 and observes 404; `8a1bd48` implements registration and passes.
- `1ac9908` sends twenty concurrent requests for five seats and observes thirteen successes; `e59fba6` changes the reservation to an atomic conditional update and passes with exactly five successes.
- `c76f7b7` exposes a missing system-theme change listener; `06fdd8d` implements it and passes.
- `cd1586f` runs real browser checks and finds contrast/focusability issues; the subsequent fixes and captured outputs are retained.

## One mixed commit

`2bdd54d` is titled as a booking-history test commit, but also contains digital-ticket implementation code. The digital-ticket tests were already committed earlier in `7fa570c`. An orchestration command continued after the first green attempt failed a visibility assertion. The next commit, `3c79154`, fixes initial visibility and passes the frontend tests. The failed output remains in `docs/tdd/30-digital-ticket-green.txt`; the succeeding output is in `31-my-bookings-ui-green.txt`.

This is a process blemish: the history is not a perfectly alternating sequence of test-only and implementation-only commits. It was not concealed by amending, squashing or rewriting commits. Tooling, formatting, documentation and generated evidence are sometimes committed alongside their relevant tests/fixes.

## Verification boundaries

- Unit/integration tests really run; database integration uses PostgreSQL, not an in-memory replacement.
- Four Chromium journeys use the real application and real database, not mocked browser API routes. They also run axe checks on eight pages each.
- Screenshots are direct Playwright captures. A temporary packaged Chromium binary was needed because the browser CDN was inaccessible in this environment.
- Gemini inference is not live-verified. Tests use a fake AiClient or mock the official SDK transport.
- GitHub Actions is configured, but no remote hosted workflow run is claimed.
- Neon/Render/Vercel deployment is documented, but not performed. The live URL remains an explicit TODO.
- Harsh must supply his own reflection and all original AI transcript exports. No transcript has been invented or summarized into `prompts/`.
