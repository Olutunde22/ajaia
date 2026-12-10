import { query } from '@/lib/db';
import { login } from '@/app/actions';
import LoginRow from '@/components/LoginRow';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  const users = await query<{ id: string; name: string; email: string }>(
    'SELECT id, name, email FROM users ORDER BY name'
  );
  return (
    <div className="login-card">
      <div className="brand">
        <span className="brand-logo" aria-hidden="true">A</span>
        <span>Ajaia Docs</span>
      </div>
      <h1>Sign in</h1>
      <p className="muted">Demo mode — pick a seeded account. No passwords.</p>
      <div className="login-list">
        {users.map((u) => (
          <form key={u.id} action={login}>
            <input type="hidden" name="id" value={u.id} />
            <LoginRow id={u.id} name={u.name} email={u.email} />
          </form>
        ))}
      </div>
    </div>
  );
}
