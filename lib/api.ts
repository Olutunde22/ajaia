import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/user';
import { query } from '@/lib/db';
import { roleFor, type Doc, type Role, type Share } from '@/lib/access';

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function err(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export function tooMany() {
  return err('Too many requests. Please slow down and try again shortly.', 429);
}

export type FullDoc = Doc & {
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
};

export async function loadDoc(id: string) {
  if (!UUID_RE.test(id)) return null;
  const rows = await query<FullDoc>('SELECT * FROM documents WHERE id = $1', [id]);
  if (!rows[0]) return null;
  const shares = await query<Share>('SELECT user_id, role FROM shares WHERE document_id = $1', [id]);
  return { doc: rows[0], shares };
}

export async function accessList(docId: string, ownerId: string) {
  return query<{ id: string; name: string; email: string; is_owner: boolean; role: Role }>(
    `SELECT u.id, u.name, u.email, (u.id = $2) AS is_owner,
       CASE WHEN u.id = $2 THEN 'owner' ELSE (SELECT s.role FROM shares s WHERE s.document_id = $1 AND s.user_id = u.id) END AS role
     FROM neon_auth.user u
     WHERE u.id = $2 OR u.id IN (SELECT user_id FROM shares WHERE document_id = $1)
     ORDER BY (u.id = $2) DESC, u.name`,
    [docId, ownerId]
  );
}

/** Resolve user + doc + access check. Returns either a response to return, or the context. */
export async function authDoc(id: string) {
  const user = await getCurrentUser();
  if (!user) return { res: err('Not signed in', 401) };
  const loaded = await loadDoc(id);
  if (!loaded) return { res: err('Document not found', 404) };
  const role = roleFor(loaded.doc, user.id, loaded.shares);
  if (!role) return { res: err('You do not have access to this document', 403) };
  return { user, role, ...loaded };
}
