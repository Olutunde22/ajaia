import { query } from '@/lib/db';
import { login } from '@/app/actions';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  const users = await query<{ id: string; name: string; email: string }>(
    'SELECT id, name, email FROM users ORDER BY name'
  );
  return (
    <div className="card">
      <h1>Sign in</h1>
      <p className="muted">Demo login — pick a seeded user. No passwords (mock auth).</p>
      <form action={login} className="login-list">
        {users.map((u) => (
          <button key={u.id} type="submit" name="id" value={u.id} className="btn">
            {u.name} <span className="muted">({u.email})</span>
          </button>
        ))}
      </form>
    </div>
  );
}
