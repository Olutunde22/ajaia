# Ajaia Docs

A lightweight collaborative document editor: create and rich-text edit documents, import files, and share them with other users.

**Live app:** https://ajaia-self.vercel.app/

## Test accounts

Sign up with any email and password on the login page. Use **Log out** to switch users.

To test sharing, sign up two accounts and share a document between them.

## Features

- **Authentication:** real email + password sign-up and sign-in via Neon Managed Better Auth. Sessions are httpOnly cookies.
- **Documents:** create, rename (title field), edit, autosave (shows Saving… / Saved / Error), and reopen.
- **Formatting:** bold, italic, underline, H1, H2, bulleted and numbered lists. Stored as HTML, so formatting survives a reload.
- **File import:** **.txt, .md and .docx only, up to 2 MB.** Each import becomes a new editable document. Any other type is rejected with a message.
- **Sharing with roles:** the owner shares by email as a **Viewer** (read-only editor, and the server rejects writes) or an **Editor**. The owner can change a role or remove access. The dashboard separates **My documents** from **Shared with me** (with the owner's name and your role), and the editor shows who has access.
- **Export:** **Download .md** turns the document into Markdown. **Export PDF** opens the print dialog with print styles that show only the page.
- **Delete:** the owner can delete a document after a confirmation.
- **Rate limits and sanitizing:** per-user limits are stored in Postgres, so they hold across serverless instances, and the server returns 429 when they are hit. Stored HTML is sanitized on the server with an allowlist that matches the editor's schema.
- **Search:** filter documents by title or content from the dashboard — results update as you type.
- **Conflict detection:** before each autosave the client checks the server's `updated_at`; if someone else saved in the meantime a warning banner appears with a Reload option.
- **Version snapshots:** every content save snapshots the previous version (throttled to one per 2 minutes). Up to 50 versions are kept per document, with a preview and restore UI.
- **Access control:** checked on the server for every request. Responses are 401 (not signed in), 403 (no access), 404 (not found) or 400 (validation).

## Run locally

Requirements: Node 20+ and a Neon Postgres project with Better Auth enabled.

```bash
npm install
cp .env.example .env.local     # set DATABASE_URL, NEON_AUTH_BASE_URL, NEON_AUTH_COOKIE_SECRET
npm run db:setup               # creates app tables (safe to re-run)
npm run dev                    # http://localhost:3000
```

To get the env vars:
1. Create a free project at [neon.tech](https://neon.tech)
2. Enable Better Auth: Settings → Better Auth → Enable Auth
3. Copy `NEON_AUTH_BASE_URL` from Settings → Better Auth → Project Info
4. Generate `NEON_AUTH_COOKIE_SECRET` with `openssl rand -base64 32`
5. Add `http://localhost:3000` as a trusted domain: `neon neon-auth domain add http://localhost:3000`

Tests and build:

```bash
npm test          # Vitest: access rules, title validation, file import, sanitize, search
npm run build
```

## Deploy (Vercel + Neon, both free)

1. Import the GitHub repo in Vercel. Next.js is detected automatically.
2. Storage → create a Neon database. This sets `DATABASE_URL`.
3. Enable Better Auth on the Neon project (Settings → Better Auth → Enable Auth).
4. Add `NEON_AUTH_BASE_URL` and `NEON_AUTH_COOKIE_SECRET` to Vercel environment variables.
5. Add your Vercel domain as a trusted auth origin: `neon neon-auth domain add https://your-app.vercel.app`
6. Run `npm run db:setup` once against that database.
7. Settings → Deployment Protection → off, so reviewers can open the app.

## Not included (on purpose)

Real-time co-editing (Vercel serverless has no persistent process for WebSockets) and comments. See ARCHITECTURE.md for why and what I'd build next.

## Docs

- [ARCHITECTURE.md](ARCHITECTURE.md): stack, data model, priorities and tradeoffs
- [AI_WORKFLOW.md](AI_WORKFLOW.md): how AI tools were used
- [SUBMISSION.md](SUBMISSION.md): what's included and status
