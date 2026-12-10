# AI workflow note

## Tools
**Claude Code** (in VS Code), with a different model for each kind of task:
- **Claude Opus** planned the work, reviewed it, and made the final calls.
- **Claude Sonnet** generated the code from a detailed spec.
- **Claude Haiku** ran the test and build checks and reported back.

## Where AI sped things up
- **Scoping:** Opus turned the brief into a requirement-by-requirement plan with a time budget. I then had a second Opus pass review that plan against the assessment text as a senior engineer would.
- **Scaffolding:** Sonnet wrote the first full version of the app in about 5 minutes: API routes, TipTap editor, sharing UI, import pipeline and tests. Writing that boilerplate by hand would have taken most of an hour.
- **Docs:** first drafts of these notes, which I then edited against what was actually built.

## What I changed or rejected
- **Rejected SQLite on Render**, which was the first suggestion for the stack. Render's free tier has no persistent disk, so reviewers' documents would vanish whenever the server restarted. I checked Neon's free tier and switched to Postgres.
- **Rejected creating the schema on each request.** The review pointed out that this can race on serverless cold starts. It became a one-time `db:setup` script.
- **Fixed a data-loss bug in the generated save endpoint.** PATCH rewrote both title and content using values read at the start of the request, so a title save that overlapped an autosave could restore old content. It now updates only the fields sent (`COALESCE`).
- **Sequenced extras:** I deferred delete, roles and a separate Save button until the core loop was deployed. Then, with time left, I added Viewer/Editor roles with unsharing, and Markdown export.
- **Overrode the AI on TanStack Query and React Hook Form.** The assistant advised skipping them to save time. I added them anyway because they are the patterns I'd use in a production codebase: consistent mutation and error states, and client validation that mirrors the server rules. The server-side initial load was kept as `initialData`.
- **Deployment through the Vercel dashboard (GitHub import)** instead of the CLI flow that was suggested. That way setup was one less tool for me.

## How I verified
- **Unit tests** (Vitest, 19 tests): access rules for owner, editor, viewer and stranger; role and title validation; file import (HTML escaping, Markdown, unsupported and corrupt files, and a zip bomb with falsified headers); and Markdown export.
- **API smoke test against the real Neon database** using curl with a different user cookie each time. It checked:
  - 401 when signed out and 403 for a stranger
  - the owned/shared lists
  - create, autosave and rename (confirming content survives a title save)
  - 400s for an empty title, an unknown share email and a .pdf upload
  - that a non-owner can't share
  - roles: a viewer gets a 403 on save, an editor can save after promotion, only the owner can remove access, the owner can't be removed, and an unshared user gets a 403
  - that a .md import works
- **Caught in review:** the first zip-bomb guard summed the zip's *declared* sizes, which an attacker controls. I sent it back so it counts the real decompressed bytes as a stream, and added a test with faked headers.
- **Build and type-check** pass (`npm run build`).
- **Security audit:** I ran Claude through a structured audit skill: recon, four parallel hunters on separate trust boundaries, then a coverage critic. The hunters found nothing exploitable. The critic then challenged one of my own exclusions: I had dismissed resource exhaustion, but a small .docx can decompress to a huge size in memory. I fixed that with an uncompressed-size cap, and also applied two hardening notes (generic import errors and security headers).
- **Manual UX pass** in the browser on the live URL: formatting buttons and their active states, save status, the error messages, and the flow of switching users.
