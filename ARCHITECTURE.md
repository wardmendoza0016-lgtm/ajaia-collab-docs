# Architecture Note

## Goal
Ship a coherent, testable slice of a collaborative editor in a 4-6 hour timebox. I prioritized depth in four areas: editing, sharing logic, file import, and persistence. Everything else was cut deliberately.

## Stack and why
| Choice | Reason |
|---|---|
| Next.js App Router + TypeScript | One repo and one deploy for UI and API |
| TipTap (StarterKit) | Bold, italic, underline, headings and lists out of the box; HTML output |
| Neon Postgres + Drizzle | Free serverless Postgres that persists on Vercel (SQLite files don't); typed schema |
| mammoth / marked | Convert `.docx` and Markdown to HTML on import |
| sanitize-html | Allowlist sanitizing of imported HTML |

## Data model
- `users` (id, email, name)
- `documents` (id, title, content as HTML, owner_id, timestamps)
- `document_shares` (document_id, user_id, permission `view|edit`), unique on (document, user)

Content is stored as TipTap HTML: simple, preserves formatting, and makes future export easy.

## Access model
`resolveAccess(ownerId, userId, sharePermission)` returns `owner | edit | view | null`. It is a pure function, unit-tested. Enforcement happens server-side in the document page, the PATCH API, and the share/unshare server actions. Hiding buttons in the UI is not the security boundary. Only the owner can share or revoke. Non-authorized users get a 404 so document existence isn't leaked.

## Key flows
- **Auth (mocked):** pick a seeded user; the user ID is stored in an httpOnly cookie and re-validated against the DB on each request.
- **Editing:** debounced autosave (800 ms) with visible Saving / Saved / Error states.
- **Import:** upload is validated (type, size, empty file), converted to HTML, sanitized to the editor's supported tags, and saved as a new document owned by the uploader.
- **Sharing:** owner enters an email and permission; re-sharing updates the permission.

## Validation and error handling
Title length, content size limit, UUID validation, file type and size checks, corrupted-file handling, and clear error messages in the UI.

## Testing
9 tests (node:test via tsx) covering access resolution and import conversion/sanitization, the two highest-risk logic areas. Vitest was my first choice, but Windows Application Control blocked its native bundler dependency on my machine, so I switched to a zero-dependency runner rather than loosening security settings.

## Deliberately cut
- Real authentication (passwords, OAuth)
- Real-time collaboration and conflict resolution (currently last write wins)
- Comments, version history, PDF export
- Sharing with users outside the seeded set (no invitations or email delivery)
- Images and tables in the editor and in `.docx` imports

## Known limitations
- A tab closed within 800 ms of the last keystroke can lose that edit.
- Two people editing at once can overwrite each other.
- A revoked collaborator with the page open only loses access on their next request.
- File type is validated by extension, not file signature.
- Demo auth is not production-grade.

## Next with 2-4 more hours
1. Markdown export (cheap, uses stored HTML)
2. Version history (snapshot on save interval)
3. API route integration tests against a Neon test branch
4. Real-time presence indicators
5. Proper auth (Auth.js) and invite-by-email