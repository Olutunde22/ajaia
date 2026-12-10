# Architecture note

## Goal and priorities
The timebox was about 3 hours, so I aimed for one complete, deployed loop: **create → format → save → import → share → the other user opens and edits**. Each step works end to end, on a real database. I chose that over covering more of Google Docs' features shallowly.

## Stack
| Layer | Choice | Why |
|---|---|---|
| App | Next.js 15 (App Router, TypeScript) | UI and API in one codebase and one deploy |
| Editor | TipTap 2 (ProseMirror) | Gives a solid rich-text editor out of the box. Its schema also cleans up imported HTML |
| DB | Neon Postgres (free tier) | Data survives restarts and redeploys, unlike SQLite on serverless hosts. Free for reviewers |
| Import | mammoth (.docx), marked (.md) | Small, well-known converters that output HTML |
| Hosting | Vercel (free) | Redeploys on every push |
| Tests | Vitest | Fast, and needs no setup for pure functions |

On the client, **TanStack Query** handles the document list and every mutation: create, import, share and autosave. It gives one consistent way to show loading and errors and to refresh after changes. The server page passes the first load in as `initialData`, so the first render needs no spinner. **React Hook Form** validates the title and share-email fields on the client, using the same rules as the server (required, 200-character limit, email format). The server still enforces them either way.

## Data model
```
users(id, name, email)
documents(id uuid, owner_id → users, title, content html, created_at, updated_at)
shares(document_id → documents, user_id → users, role 'viewer'|'editor')   -- PK (document_id, user_id)
```
Content is stored as **HTML**. TipTap reads and writes HTML, and imports turn into HTML too, so one format carries the editor, storage and import. The tradeoff is that structured diffing (for version history or merges) would be harder than with ProseMirror JSON.

## Access logic
`lib/access.ts` holds pure functions:
- `roleFor(doc, userId, shares)` returns `owner`, `editor`, `viewer` or nothing.
- `canAccess`: any role can **read**.
- `canEdit`: the owner or an editor can **write**. PATCH returns 403 for viewers, and the UI makes the editor read-only.
- `canManage`: only the owner can **share, change roles or unshare**.

Every API route and page goes through `authDoc()` / `loadDoc()` in `lib/api.ts`, so the server checks these rules on every request. Keeping them as pure functions also makes them easy to unit-test.

## Key decisions
- **Mock auth:** the user picks one of three seeded users, and an httpOnly cookie stores the user id. This keeps the time on sharing logic, which is the part being evaluated, instead of on login. It is **not secure** (anyone can choose any user), and the README says so.
- **Roles (stretch):** I first built a single shared-editor level to get the core loop working, then added Viewer/Editor with time to spare. It's one `role` column with a CHECK constraint. Re-sharing upserts the role, and unsharing deletes the row, so access is revoked on the next request.
- **Autosave:** a debounced PATCH (800 ms) with a visible status. The server updates only the fields sent (`COALESCE`), so a title save can't overwrite newer content.
- **Import creates a new document** instead of merging into an existing one. That is simpler to understand and cannot destroy work.
- **Schema setup** is a one-time script (`npm run db:setup`) rather than running on every request, which avoids races on serverless cold starts.
- **Validation:** title must be non-empty and at most 200 characters; content is capped at 500,000 characters; uploads at 2 MB and limited to known types; share emails must belong to existing users; malformed IDs return 404.

## Security review
I ran a structured, source-only security audit: 4 reconnaissance agents, 4 vulnerability hunters, and a coverage critic. It found **no confirmed vulnerabilities**. What it checked:
- per-document authorization on every route
- share permissions
- parameterized SQL
- CSRF
- file-import handling
- stored-HTML XSS: imported or saved HTML is only rendered through TipTap's schema, which drops scripts, event handlers and URLs

Fixes applied from its hardening notes:
- **Zip-bomb guard:** before mammoth parses a .docx, its entries are decompressed as a stream and the bytes counted. Import aborts once the total passes 20 MB, or if the file has more than 2,000 entries. Zip header sizes are not trusted, because an attacker can fake them; a test covers that case. The 2 MB upload limit alone applied only to the compressed size.
- **Generic import errors:** unexpected failures return a fixed message and are logged on the server instead of returning raw database or library errors.
- **Security headers:** `X-Frame-Options: DENY`, CSP `frame-ancestors 'none'`, `nosniff`, `Referrer-Policy` and HSTS.

Known and accepted: the mock login means anyone can act as any user, so the app is for demos only. HTML is not yet sanitized on the server; it is safe only because of the editor's schema. There are no per-user rate limits. `npm audit` flags `postcss` inside Next.js. postcss runs only at build time on our own CSS and never sees user input, so it isn't reachable. The only fix is upgrading to Next 16, a breaking change that is deferred.

## Deliberately cut
Real-time co-editing (two editors open at once means the last write wins), commenter role, delete, version history, PDF export, comments, real auth.

## Next 2–4 hours
1. Real auth (magic link or OAuth) to replace the user picker.
2. Server-side HTML sanitizing and per-user rate limits.
3. Version snapshots on save, plus a restore option.
4. Conflict warning: send `updated_at` with each save and reject stale writes.
5. PDF export.
