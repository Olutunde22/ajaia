import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { accessList, authDoc, err } from '@/lib/api';
import { canManage } from '@/lib/access';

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
  if (!canManage(r.doc, r.user.id)) return err('Only the owner can share this document', 403);

  const body = await req.json().catch(() => null);
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!email) return err('Email is required', 400);

  const found = await query<{ id: string }>('SELECT id FROM users WHERE lower(email) = $1', [email]);
  if (!found[0]) return err('No user with that email', 400);
  if (found[0].id === r.user.id) return err('You already own this document', 400);

  await query(
    'INSERT INTO shares (document_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [id, found[0].id]
  );
  return NextResponse.json(await accessList(id, r.doc.owner_id));
}
