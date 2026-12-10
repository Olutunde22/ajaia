import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { authDoc, err, tooMany } from '@/lib/api';
import { rateLimit } from '@/lib/rateLimit';
import { sanitizeDocHtml } from '@/lib/sanitize';
import { snapshotVersion } from '@/lib/versions';
import { MAX_CONTENT, canEdit, canManage, validateTitle } from '@/lib/access';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  const r = await authDoc(id);
  if ('res' in r) return r.res;
  return NextResponse.json(r.doc);
}

export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  const r = await authDoc(id);
  if ('res' in r) return r.res;
  if (!(await rateLimit(`write:${r.user.id}`, 300, 60))) return tooMany();
  if (!canEdit(r.doc, r.user.id, r.shares)) return err('You have view-only access to this document', 403);
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') return err('Invalid JSON body', 400);

  // Only update fields that were sent, so a title save can't overwrite a newer content save.
  let title: string | null = null;
  let content: string | null = null;
  try {
    if (body.title !== undefined) title = validateTitle(body.title);
    if (body.content !== undefined) {
      if (typeof body.content !== 'string') throw new Error('Content must be a string');
      if (body.content.length > MAX_CONTENT) throw new Error('Content is too large');
      content = sanitizeDocHtml(body.content);
    }
  } catch (e) {
    return err((e as Error).message, 400);
  }
  if (content !== null) await snapshotVersion(id, r.doc.title, r.doc.content, r.user.id, true);
  const rows = await query<{ updated_at: string }>(
    'UPDATE documents SET title = COALESCE($1, title), content = COALESCE($2, content), updated_at = now() WHERE id = $3 RETURNING updated_at',
    [title, content, id]
  );
  return NextResponse.json({ ok: true, updated_at: rows[0].updated_at });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  const r = await authDoc(id);
  if ('res' in r) return r.res;
  if (!(await rateLimit(`delete:${r.user.id}`, 60, 3600))) return tooMany();
  if (!canManage(r.doc, r.user.id)) return err('Only the owner can delete this document', 403);
  await query('DELETE FROM documents WHERE id = $1', [id]);
  return NextResponse.json({ ok: true });
}
