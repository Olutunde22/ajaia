# Ajaia Docs

A lightweight collaborative document editor: create and rich-text edit documents, import files, and share them with other users.

**Live app:** https://ajaia-self.vercel.app/

## Test accounts (mock login, no passwords)

| User  | Email             | Notes                                                |
|-------|-------------------|------------------------------------------------------|
| Alice | alice@ajaia.test  | Owns "Welcome to Ajaia Docs", already shared with Bob |
| Bob   | bob@ajaia.test    | Sees the welcome doc under "Shared with me"           |
| Carol | carol@ajaia.test  | Has no access until someone shares with her           |

Pick a user on the login page. Use **Log out** to switch users.

## Features

- **Documents:** create, rename (title field), edit, autosave (shows Saving… / Saved / Error), and reopen.
- **Formatting:** bold, italic, underline, H1, H2, bulleted and numbered lists. Stored as HTML, so formatting survives a reload.
- **File import:** **.txt, .md and .docx only, up to 2 MB.** Each import becomes a new editable document. Any other type is rejected with a message.
- **Sharing with roles:** the owner shares by email as a **Viewer** (read-only editor, and the server rejects writes) or an **Editor**. The owner can change a role or remove access. The dashboard separates **My documents** from **Shared with me** (with the owner's name and your role), and the editor shows who has access.
- **Export:** **Download .md** turns the document into Markdown. **Export PDF** opens the print dialog with print styles that show only the page.
- **Delete:** the owner can delete a document after a confirmation.
- **Rate limits and sanitizing:** per-user limits are stored in Postgres, so they hold across serverless instances, and the server returns 429 when they are hit. Stored HTML is sanitized on the server with an allowlist that matches the editor's schema.
- **Access control:** checked on the server for every request. Responses are 401 (not signed in), 403 (no access), 404 (not found) or 400 (validation).

## Run locally

Requirements: Node 20+ and a Postgres database (a free [Neon](https://neon.tech) project works).

```bash
npm install
cp .env.example .env.local     # set DATABASE_URL=postgres://...
npm run db:setup               # creates tables and seeds users + welcome doc (safe to re-run)
npm run dev                    # http://localhost:3000
```

Tests and build:

```bash
npm test          # Vitest: access rules, title validation, file import
npm run build
```

## Deploy (Vercel + Neon, both free)

1. Import the GitHub repo in Vercel. Next.js is detected automatically.
2. Storage → create a Neon database. This sets `DATABASE_URL`.
3. Run `npm run db:setup` once against that database.
4. Settings → Deployment Protection → off, so reviewers can open the app.

## Not included (on purpose)

Real authentication, real-time co-editing, a version-history UI (the API exists, but there is no UI yet), search UI, and comments. See ARCHITECTURE.md for why and what I'd build next.

## Docs

- [ARCHITECTURE.md](ARCHITECTURE.md): stack, data model, priorities and tradeoffs
- [AI_WORKFLOW.md](AI_WORKFLOW.md): how AI tools were used
- [SUBMISSION.md](SUBMISSION.md): what's included and status
