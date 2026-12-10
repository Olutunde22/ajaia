import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { UUID_RE, authDoc, err, tooMany } from '@/lib/api';
import { canEdit } from '@/lib/access';
import { rateLimit } from '@/lib/rateLimit';
import { sanitizeDocHtml } from '@/lib/sanitize';
import { snapshotVersion } from '@/lib/versions';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ id: string; versionId: string }> };

export async function POST(_req: Request, { params }: Ctx) {
  const { id, versionId } = await params;
  const r = await authDoc(id);
  if ('res' in r) return r.res;
  if (!(await rateLimit(`write:${r.user.id}`, 300, 60))) return tooMany();
  if (!canEdit(r.doc, r.user.id, r.shares)) return err('You have view-only access to this document', 403);
  if (!UUID_RE.test(versionId)) return err('Version not found', 404);
  const found = await query<{ title: string; content: string }>(
    'SELECT title, content FROM document_versions WHERE id = $1 AND document_id = $2',
    [versionId, id]
  );
  if (!found[0]) return err('Version not found', 404);

  await snapshotVersion(id, r.doc.title, r.doc.content, r.user.id, false);
  const content = sanitizeDocHtml(found[0].content);
  await query('UPDATE documents SET title = $1, content = $2, updated_at = now() WHERE id = $3', [
    found[0].title,
    content,
    id,
  ]);
  const rows = await query<{ updated_at: string }>('SELECT updated_at FROM documents WHERE id = $1', [id]);
  return NextResponse.json({ ok: true, title: found[0].title, content, updated_at: rows[0].updated_at });
}
