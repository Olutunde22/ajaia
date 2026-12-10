# Architecture note

## Goal and priorities
The timebox was about 3 hours, so I aimed for one complete, deployed loop: **create → format → save → import → share → the other user opens and edits**. Each step works end to end, on a real database. I chose that over covering more of Google Docs' features shallowly.

## Stack
| Layer | Choice | Why |
|---|---|---|
| App | Next.js 15 (App Router, TypeScript) | UI and API in one codebase and one deploy |
| Auth | Neon Managed Better Auth (`@neon/auth`) | Users and sessions live in the same Neon database, no extra service |
| Editor | TipTap 2 (ProseMirror) | Gives a solid rich-text editor out of the box. Its schema also cleans up imported HTML |
| DB | Neon Postgres (free tier) | Data survives restarts and redeploys, unlike SQLite on serverless hosts. Free for reviewers |
| Import | mammoth (.docx), marked (.md) | Small, well-known converters that output HTML |
| Hosting | Vercel (free) | Redeploys on every push |
| Tests | Vitest | Fast, and needs no setup for pure functions |

On the client, **TanStack Query** handles the document list and every mutation: create, import, share and autosave. It gives one consistent way to show loading and errors and to refresh after changes. The server page passes the first load in as `initialData`, so the first render needs no spinner. **React Hook Form** validates the title, share-email, and login fields on the client, using the same rules as the server (required, 200-character limit, email format). The server still enforces them either way.

## Data model
```
neon_auth.user(id, name, email, ...)          -- managed by Neon Auth
neon_auth.session(id, user_id, ...)           -- managed by Neon Auth

documents(id uuid, owner_id → neon_auth.user, title, content html, created_at, updated_at)
shares(document_id → documents, user_id → neon_auth.user, role 'viewer'|'editor')   -- PK (document_id, user_id)
document_versions(id uuid, document_id → documents, title, content, created_by, created_at)
rate_limits(key, window_start, count)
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
- **Real auth:** email + password via [Neon Managed Better Auth](https://neon.com/docs/auth/overview) (`@neon/auth`). Better Auth runs as a managed service on the same Neon branch — users and sessions live in the `neon_auth` schema, queryable with SQL. `lib/auth/server.ts` creates the server instance with `createNeonAuth`; `lib/auth/client.ts` creates the browser client with `createAuthClient`. `getCurrentUser()` calls `auth.getSession()` on every server request. The catch-all route `app/api/auth/[...path]` proxies all auth requests to the managed service.
- **Roles:** one `role` column with a CHECK constraint (`viewer` | `editor`). Re-sharing upserts the role, and unsharing deletes the row, so access is revoked on the next request.
- **Autosave + conflict detection:** a debounced PATCH (800 ms) with a visible status. Before each save the client fetches the document's `updated_at`; if it is newer than the last save the write is skipped and a dismissible warning banner is shown with a Reload option. The server updates only the fields sent (`COALESCE`), so a title save can't overwrite newer content.
- **Version snapshots:** every content save snapshots the previous title + content into `document_versions` (throttled: skips if a version exists from the last 2 minutes). Up to 50 versions are kept per document via a trim query on each write.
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
- stored-HTML XSS: imported or saved HTML is sanitized on the server with an allowlist matching the editor's schema, and only rendered through TipTap's schema

Fixes applied from its hardening notes:
- **Server-side HTML sanitizing:** `lib/sanitize.ts` runs `sanitize-html` with an allowlist matching the TipTap schema on every save and import.
- **Per-user rate limits:** Postgres-backed fixed-window limiter in `lib/rateLimit.ts`. Limits hold across serverless instances; server returns 429 when hit.
- **Zip-bomb guard:** before mammoth parses a .docx, its entries are decompressed as a stream and the bytes counted. Import aborts once the total passes 20 MB, or if the file has more than 2,000 entries. Zip header sizes are not trusted, because an attacker can fake them; a test covers that case.
- **Generic import errors:** unexpected failures return a fixed message and are logged on the server instead of returning raw database or library errors.
- **Security headers:** `X-Frame-Options: DENY`, CSP `frame-ancestors 'none'`, `nosniff`, `Referrer-Policy` and HSTS.

Known and accepted: `npm audit` flags `postcss` inside Next.js. postcss runs only at build time on our own CSS and never sees user input, so it isn't reachable. The only fix is upgrading to Next 16, a breaking change that is deferred.

## Deliberately cut
- **Real-time co-editing:** Vercel runs serverless functions — there is no persistent process to hold a WebSocket connection open. A Y.js/TipTap Collaboration setup would need a second always-on server (e.g. Railway or Fly.io). That is a separate infrastructure deployment outside the scope of this timebox, so the last write wins. The conflict warning (see below) covers the main pain point.
- Commenter role, search UI, comments, and OAuth social login (Google requires own OAuth app credentials for production; GitHub always requires own credentials — deferred to avoid the setup overhead).

## Next 2–4 hours
1. OAuth providers (GitHub, Google).
2. Real-time presence — requires a persistent WebSocket server outside Vercel (e.g. PartyKit on Cloudflare Workers or a small Node process on Railway).
