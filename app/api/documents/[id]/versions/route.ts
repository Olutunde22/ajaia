import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { authDoc } from '@/lib/api';
import { MAX_VERSIONS } from '@/lib/versions';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  const r = await authDoc(id);
  if ('res' in r) return r.res;
  const rows = await query(
    `SELECT v.id, v.title, v.created_at, u.name AS created_by_name
     FROM document_versions v LEFT JOIN neon_auth.user u ON u.id = v.created_by
     WHERE v.document_id = $1 ORDER BY v.created_at DESC LIMIT ${MAX_VERSIONS}`,
    [id]
  );
  return NextResponse.json(rows);
}
