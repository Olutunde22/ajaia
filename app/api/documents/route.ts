import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/user';
import { query } from '@/lib/db';
import { err, tooMany } from '@/lib/api';
import { rateLimit } from '@/lib/rateLimit';
import { MAX_QUERY, ORDER_SQL, OWNED_SQL, SEARCH_FILTER, SHARED_SQL, escapeLike } from '@/lib/search';
import { validateTitle } from '@/lib/access';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return err('Not signed in', 401);
  const q = (new URL(req.url).searchParams.get('q') ?? '').trim();
  if (q.length > MAX_QUERY) return err(`Search must be ${MAX_QUERY} characters or fewer`, 400);
  const params: unknown[] = q ? [user.id, `%${escapeLike(q)}%`] : [user.id];
  const filter = q ? SEARCH_FILTER : '';
  const owned = await query(OWNED_SQL + filter + ORDER_SQL, params);
  const shared = await query(SHARED_SQL + filter + ORDER_SQL, params);
  return NextResponse.json({ owned, shared });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return err('Not signed in', 401);
  if (!(await rateLimit(`create:${user.id}`, 30, 3600))) return tooMany();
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
