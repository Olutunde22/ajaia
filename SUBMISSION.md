# Submission: Ajaia AI-Native Full Stack Developer Assignment

**Candidate:** Olutunde Solabi

- **Live app:** https://ajaia-self.vercel.app/
- **Source:** https://github.com/Olutunde22/ajaia (a copy is also in this folder)
- **Walkthrough video:** see `VIDEO_URL.txt`

## Test accounts

Sign up with any email and password on the login page. Use **Log out** to switch users.

To test sharing, sign up two accounts and share a document between them.

**Suggested 2-minute check:** sign up and create a doc. Format it, rename it, then refresh to see that it persisted. Import a .md file. Share the doc with another account as **Viewer** — it opens read-only. Switch them to **Editor** and they can now edit. Try **Download .md** and **Export PDF**. Open the version history panel to preview and restore a previous snapshot.

## What's in this folder
| File | Contents |
|---|---|
| `app/`, `components/`, `lib/`, `scripts/`, `tests/`, config files | Source code |
| `README.md` | Setup, run, test and deploy instructions |
| `ARCHITECTURE.md` | Architecture note: priorities, data model, tradeoffs, next steps |
| `AI_WORKFLOW.md` | AI tools used, what was changed or rejected, how it was verified |
| `SUBMISSION.md` | This file |
| `VIDEO_URL.txt` | Walkthrough video link |
| `.env.example` | Required environment variables |

## Status
| Requirement | Status |
|---|---|
| Create / rename / edit / save / reopen | ✅ Working (autosave with a status indicator) |
| Rich text: bold, italic, underline, H1/H2, bulleted and numbered lists | ✅ Working |
| File upload: .txt / .md / .docx (≤2 MB) → new document | ✅ Working |
| Sharing: owner, share by email, owned vs shared views | ✅ Working, with **Viewer/Editor roles** and unsharing (stretch) |
| Export to Markdown and PDF; delete documents | ✅ Working (stretch) |
| Rate limiting and server-side HTML sanitizing | ✅ Working (stretch) |
| Security hardening | ✅ Zip-bomb guard, generic import errors, security headers (from a structured security audit) |
| Persistence: Postgres (Neon), formatting stored as HTML | ✅ Working |
| Validation and error handling (401/403/404/400 with UI messages) | ✅ Working |
| Automated tests | ✅ 33 Vitest tests |
| Search | ✅ Filter by title or content; results update as you type (stretch) |
| Deployment | ✅ Vercel + Neon, both on free tiers |
| Auth | ✅ Real email + password via Neon Managed Better Auth |
| Version history | ✅ Snapshots on every save (throttled, 50 max); full UI with preview and restore (stretch) |
| Conflict detection | ✅ `updated_at` check before each save; dismissible warning banner with Reload option (stretch) |

**Not built (on purpose):** real-time co-editing (Vercel serverless has no persistent process for WebSockets; would need a second always-on deployment), comments.

**Next 2–4 hours:** OAuth providers (GitHub, Google); real-time presence via a persistent WebSocket server (e.g. PartyKit on Cloudflare Workers).
