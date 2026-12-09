# AI Workflow Note

## Tools used
- **Claude (chat):** planning, scope decisions, code generation, debugging
- **VS Code + terminal:** editing and running everything locally
- **Neon CLI and VS Code plugin:** linking the database and pulling env variables

## Process
1. **Planning first:** I asked AI to break the assignment into a stack choice, a scope list (must-have vs cut), and a time budget before writing code.
2. **Built in small verified chunks:** schema, then mock auth, then the editor, then sharing, then upload, then tests. I ran and manually tested each chunk before moving on.
3. **Gave AI the real output:** I pasted terminal errors and logs back, so fixes were based on evidence rather than guesses.

## Where AI materially sped me up
- Drizzle schema, API route validation, and server actions
- TipTap editor wiring and the sharing UI
- Diagnosing environment errors quickly (Next.js config conflict, route/page collision, npm and Windows issues)

## What I changed or rejected
- **Rejected `--force` / `--legacy-peer-deps`** for a dependency conflict and fixed the root cause by aligning `@types/node`.
- **Turned off Next.js Cache Components** because the app is fully dynamic, and removed the dependent `partialPrefetching` flag.
- **Refactored for testability:** moved pure access and import logic out of DB-importing files so tests run without a database.
- **Replaced Vitest with Node's test runner** after Windows Application Control blocked Vitest's native dependency; I chose this over weakening security settings.
- **Fixed a file-placement mistake** (page placed inside the API route folder) that AI-provided instructions made easy to get wrong.
- <ADD: anything else you personally changed, e.g. UI tweaks or copy>

## How I verified
- **Correctness:** 9 automated tests on access control and sanitization; manual flows for owner, edit, view-only, and unrelated users (404).
- **UX:** tested rename, formatting, autosave and refresh persistence, plus error states (bad file type, empty file, empty title).
- **Reliability:** `npm run build` before each push; tested the deployed Vercel URL, not just localhost.
- **Security:** server-side permission checks, sanitized imports, secrets kept out of git.