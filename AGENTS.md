# AGENTS.md

## Working with Halint (`@hafidhaulia/eslint-config`)

- **Fix root causes, don't suppress:** Never add `eslint-disable`, `@ts-ignore`, `@ts-nocheck`, or `as any` to silence lint errors.
- **Explicit error handling:** Unused `catch` bindings and silent catches are flagged (`halint/no-silent-catch`, `caughtErrors: 'all'`). Use, log, or rethrow the error, or add `// expected: <why>` when ignoring an expected failure.
- **Keep functions small:** `complexity` (15), `max-depth` (4), and `max-lines-per-function` (120) warn when functions grow too large. Split helpers instead of suppressing.
- **Verify before finishing:** Run `pnpm test`, `pnpm typecheck`, and `pnpm lint`.
