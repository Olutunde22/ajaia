import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { accessList, authDoc, err, tooMany } from '@/lib/api';
import { rateLimit } from '@/lib/rateLimit';
import { canManage, validateRole } from '@/lib/access';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  const r = await authDoc(id);
  if ('res' in r) return r.res;
  return NextResponse.json(await accessList(id, r.doc.owner_id));
}

export async function POST(req: Request, { params }: Ctx) {
  const { id } = await params;
  const r = await authDoc(id);
  if ('res' in r) return r.res;
  if (!(await rateLimit(`share:${r.user.id}`, 60, 3600))) return tooMany();
  if (!canManage(r.doc, r.user.id)) return err('Only the owner can share this document', 403);

  const body = await req.json().catch(() => null);
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!email) return err('Email is required', 400);

  let role: 'viewer' | 'editor';
  try {
    role = validateRole(body?.role ?? 'editor');
  } catch (e) {
    return err((e as Error).message, 400);
  }

  const found = await query<{ id: string }>('SELECT id FROM neon_auth.user WHERE lower(email) = $1', [email]);
  if (!found[0]) return err('No user with that email', 400);
  if (found[0].id === r.user.id) return err('You already own this document', 400);

  await query(
    `INSERT INTO shares (document_id, user_id, role) VALUES ($1, $2, $3)
     ON CONFLICT (document_id, user_id) DO UPDATE SET role = EXCLUDED.role`,
    [id, found[0].id, role]
  );
  return NextResponse.json(await accessList(id, r.doc.owner_id));
}

export async function DELETE(req: Request, { params }: Ctx) {
  const { id } = await params;
  const r = await authDoc(id);
  if ('res' in r) return r.res;
  if (!(await rateLimit(`share:${r.user.id}`, 60, 3600))) return tooMany();
  if (!canManage(r.doc, r.user.id)) return err('Only the owner can remove access', 403);

  const body = await req.json().catch(() => null);
  const userId = typeof body?.userId === 'string' ? body.userId : '';
  if (!userId) return err('userId is required', 400);
  if (userId === r.doc.owner_id) return err('The owner cannot be removed', 400);

  await query('DELETE FROM shares WHERE document_id = $1 AND user_id = $2', [id, userId]);
  return NextResponse.json(await accessList(id, r.doc.owner_id));
}
