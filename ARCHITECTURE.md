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
shares(document_id → documents, user_id → users)   -- PK (document_id, user_id)
```
Content is stored as **HTML**. TipTap reads and writes HTML, and imports turn into HTML too, so one format carries the editor, storage and import. The tradeoff is that structured diffing (for version history or merges) would be harder than with ProseMirror JSON.

## Access logic
`lib/access.ts` holds pure functions:
- `canAccess(doc, userId, sharedIds)`: the owner or a shared user can **read and edit**.
- `canManage(doc, userId)`: only the owner can **share**.

Every API route and page goes through `authDoc()` / `loadDoc()` in `lib/api.ts`, so the server checks these rules on every request. Keeping them as pure functions also makes them easy to unit-test.

## Key decisions
- **Mock auth:** the user picks one of three seeded users, and an httpOnly cookie stores the user id. This keeps the time on sharing logic, which is the part being evaluated, instead of on login. It is **not secure** (anyone can choose any user), and the README says so.
- **Shared users edit:** one access level keeps the demo clear. Alice shares, Bob edits, and Alice sees the change.
- **Autosave:** a debounced PATCH (800 ms) with a visible status. The server updates only the fields sent (`COALESCE`), so a title save can't overwrite newer content.
- **Import creates a new document** instead of merging into an existing one. That is simpler to understand and cannot destroy work.
- **Schema setup** is a one-time script (`npm run db:setup`) rather than running on every request, which avoids races on serverless cold starts.
- **Validation:** title must be non-empty and at most 200 characters; content is capped at 500,000 characters; uploads at 2 MB and limited to known types; share emails must belong to existing users; malformed IDs return 404.

## Deliberately cut
Real-time co-editing (two editors open at once means the last write wins), read-only/commenter roles, unsharing, delete, version history, export, comments, real auth.

## Next 2–4 hours
1. Real auth (magic link or OAuth) to replace the user picker.
2. Viewer/editor roles and unsharing (add a `role` column on `shares`).
3. Version snapshots on save, plus a restore option.
4. Conflict warning: send `updated_at` with each save and reject stale writes.
5. Export to Markdown/PDF.
