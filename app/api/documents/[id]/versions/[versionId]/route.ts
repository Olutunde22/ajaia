import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { UUID_RE, authDoc, err } from '@/lib/api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ id: string; versionId: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const { id, versionId } = await params;
  const r = await authDoc(id);
  if ('res' in r) return r.res;
  if (!UUID_RE.test(versionId)) return err('Version not found', 404);
  const rows = await query(
    'SELECT id, title, content, created_at FROM document_versions WHERE id = $1 AND document_id = $2',
    [versionId, id]
  );
  if (!rows[0]) return err('Version not found', 404);
  return NextResponse.json(rows[0]);
}
