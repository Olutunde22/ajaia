# Submission: Ajaia AI-Native Full Stack Developer Assignment

**Candidate:** Olutunde Solabi

- **Live app:** https://ajaia-self.vercel.app/
- **Source:** https://github.com/Olutunde22/ajaia (a copy is also in this folder)
- **Walkthrough video:** see `VIDEO_URL.txt`

## Test accounts
Mock login with no passwords: pick a user on the login page.
- **alice@ajaia.test:** owns "Welcome to Ajaia Docs", which is shared with Bob
- **bob@ajaia.test:** sees that doc under "Shared with me"
- **carol@ajaia.test:** no access to anything until something is shared with her

**Suggested 2-minute check:** sign in as Alice and create a doc. Format it, rename it, then refresh to see that it persisted. Import a .md file. Share the doc with carol@ajaia.test as **Viewer**. Log out, sign in as Carol, and open it under "Shared with me": it is read-only. Back as Alice, switch Carol to **Editor**, and Carol can now edit. Try **Download .md**.

## What's in this folder
| File | Contents |
|---|---|
| `app/`, `components/`, `lib/`, `scripts/`, `tests/`, config files | Source code |
| `README.md` | Setup, run, test and deploy instructions; test accounts |
| `ARCHITECTURE.md` | Architecture note: priorities, data model, tradeoffs, next steps |
| `AI_WORKFLOW.md` | AI tools used, what was changed or rejected, how it was verified |
| `SUBMISSION.md` | This file |
| `VIDEO_URL.txt` | Walkthrough video link |
| `.env.example` | Required environment variable |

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
| Automated tests | ✅ 29 Vitest tests |
| Deployment | ✅ Vercel + Neon, both on free tiers |
| Auth | ⚠️ Simulated (pick a seeded user). Not secure; on purpose for the timebox |

**Not built (on purpose):** real-time co-editing (the last save wins), comments. **Partial:** version history and search have API endpoints but no UI yet.

**Next 2–4 hours:** real auth; version snapshots with restore; a stale-write conflict warning; server-side HTML sanitizing; rate limits.
