import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { getCurrentUser } from '@/lib/user';
import { logout } from '@/app/actions';

export const metadata: Metadata = { title: 'Ajaia Docs', description: 'Simple collaborative documents' };
export const dynamic = 'force-dynamic';

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser().catch(() => null);
  return (
    <html lang="en">
      <body>
        <header className="header">
          <Link href="/" className="brand">Ajaia Docs</Link>
          {user && (
            <div className="header-right">
              <span>{user.name}</span>
              <form action={logout}>
                <button type="submit" className="btn">Logout</button>
              </form>
            </div>
          )}
        </header>
        <main className="main">{children}</main>
      </body>
    </html>
  );
}
