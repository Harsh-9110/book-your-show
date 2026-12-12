# Final local verification

These files preserve actual command output from the final handoff checks. The application source revision is recorded in [the generated test report](../TEST_REPORT.md); later changes only document the results.

| Check                                                                         | Observed result                | Evidence                                                                                  |
| ----------------------------------------------------------------------------- | ------------------------------ | ----------------------------------------------------------------------------------------- |
| Clean dependency install and Prisma generation                                | Exit 0                         | [clean-install.txt](clean-install.txt)                                                    |
| ESLint, TypeScript, both suites and both production builds (`npm run verify`) | Exit 0                         | [final-checks.txt](final-checks.txt), [generated report](../TEST_REPORT.md)               |
| Fresh database migrations, seed and compiled production server                | Exit 0                         | [production-smoke.txt](production-smoke.txt)                                              |
| Four real Chromium journeys, desktop/mobile, light/dark                       | Four passed                    | [browser log](../tdd/43-final-browser-green.txt), [JSON results](../results/browser.json) |
| Accessibility checks on eight pages in each browser mode                      | 32 checks, zero axe violations | `docs/results/accessibility-*.json`                                                       |

The production smoke check created an empty disposable PostgreSQL database, applied all three migrations, seeded it, ran the actual `npm start -w backend` command, and checked health, unauthenticated protection, seeded-user login, the 20-event list and Swagger. The start command also verified that an already-migrated database had no pending migrations.

Node was 24.24.0; npm was 11.21.3. Local PostgreSQL was the real version 18.1 binary supplied by embedded-postgres. Dependency installation emitted deprecation/install-script notices, retained in the log; the explicit Prisma generation, builds and tests succeeded. No vulnerability-free claim is made.

The complete commit-message audit checked Conventional Commit prefixes, the AI contribution line and two empty lines before the exact co-author trailer. The only file created in `prompts/` is its permitted README. The mixed test/implementation commit is disclosed in [process notes](../DEVELOPMENT_PROCESS.md). The handoff uses a Git bundle so these commits are preserved.

No GitHub-hosted CI run, public deployment, live Gemini response or manual accessibility certification is claimed. Those are distinct from the successful local checks above.
