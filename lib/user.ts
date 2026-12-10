import { cookies } from 'next/headers';
import { query } from '@/lib/db';

export type User = { id: string; name: string; email: string };

export async function getCurrentUser(): Promise<User | null> {
  const uid = (await cookies()).get('uid')?.value;
  if (!uid) return null;
  const rows = await query<User>('SELECT id, name, email FROM users WHERE id = $1', [uid]);
  return rows[0] ?? null;
}
