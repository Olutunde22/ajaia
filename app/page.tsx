import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/user';
import { query } from '@/lib/db';
import Dashboard from '@/components/Dashboard';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const owned = await query(
    'SELECT id, title, updated_at FROM documents WHERE owner_id = $1 ORDER BY updated_at DESC',
    [user.id]
  );
  const shared = await query(
    `SELECT d.id, d.title, d.updated_at, u.name AS owner_name, s.role
     FROM documents d JOIN shares s ON s.document_id = d.id JOIN neon_auth.user u ON u.id = d.owner_id
     WHERE s.user_id = $1 ORDER BY d.updated_at DESC`,
    [user.id]
  );
  // Round-trip through JSON so Date values match what the API returns.
  return <Dashboard initialData={JSON.parse(JSON.stringify({ owned, shared }))} />;
}
