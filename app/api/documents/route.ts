import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/user';
import { query } from '@/lib/db';
import { err } from '@/lib/api';
import { validateTitle } from '@/lib/access';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return err('Not signed in', 401);
  const owned = await query(
    'SELECT id, title, updated_at FROM documents WHERE owner_id = $1 ORDER BY updated_at DESC',
    [user.id]
  );
  const shared = await query(
    `SELECT d.id, d.title, d.updated_at, u.name AS owner_name, s.role
     FROM documents d JOIN shares s ON s.document_id = d.id JOIN users u ON u.id = d.owner_id
     WHERE s.user_id = $1 ORDER BY d.updated_at DESC`,
    [user.id]
  );
  return NextResponse.json({ owned, shared });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return err('Not signed in', 401);
  const body = await req.json().catch(() => ({}));
  let title = 'Untitled document';
  if (body?.title !== undefined) {
    try {
      title = validateTitle(body.title);
    } catch (e) {
      return err((e as Error).message, 400);
    }
  }
  const rows = await query<{ id: string }>(
    'INSERT INTO documents (owner_id, title) VALUES ($1, $2) RETURNING id',
    [user.id, title]
  );
  return NextResponse.json({ id: rows[0].id });
}
