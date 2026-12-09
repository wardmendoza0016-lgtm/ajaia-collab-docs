# Ajaia Docs: Lightweight Collaborative Document Editor

A small full-stack document editor: create and edit rich-text documents, import files, and share with other users.

**Live demo:** <LIVE_URL>
**Walkthrough video:** <VIDEO_URL>

## Test accounts (no password, demo login)
Pick a user on the home page:
| Name | Email |
|---|---|
| Alice Owner | alice@ajaia.test |
| Bob Collaborator | bob@ajaia.test |
| Carol Reviewer | carol@ajaia.test |

Suggested review flow: log in as Alice, create a document, share it with `bob@ajaia.test`, then use "Switch user" to log in as Bob and see it under "Shared with me".

## Features
- Create, rename, edit, save and reopen documents (autosave)
- Rich text: bold, italic, underline, H1/H2, bulleted and numbered lists
- File import: `.txt`, `.md`, `.docx` (max 2 MB) becomes a new editable document
- Sharing by email with **view** or **edit** permission; owner can revoke
- "My documents" vs "Shared with me" views
- Access enforced on the server

## Tech stack
Next.js 16 (App Router) · TypeScript · TipTap · Drizzle ORM · Neon Postgres · mammoth · marked · sanitize-html · Vercel

## Run locally
Prerequisites: Node 20+ and a Postgres database (a free Neon project works).

```bash
git clone <REPO_URL>
cd ajaia-collab-docs
npm install
cp .env.example .env.local     # then fill in your connection strings
npm run db:push                # create tables
npm run db:seed                # create the 3 demo users
npm run dev                    # http://localhost:3000
```

## Tests
```bash
npm test
```
Runs 9 tests with Node's built-in test runner (via `tsx`): access-control logic and import sanitization.

## Scripts
| Script | Purpose |
|---|---|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm test` | Run unit tests |
| `npm run db:push` | Sync schema to the database |
| `npm run db:seed` | Seed demo users |

## Status
**Working:** everything listed under Features.
**Incomplete / deliberately cut:** see ARCHITECTURE.md.
**Next with 2-4 more hours:** see ARCHITECTURE.md.