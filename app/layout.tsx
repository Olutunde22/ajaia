import type { Metadata } from 'next';
import Link from 'next/link';
import { Inter } from 'next/font/google';
import './globals.css';
import { getCurrentUser } from '@/lib/user';
import { logout } from '@/app/actions';
import Providers from '@/components/Providers';
import Avatar from '@/components/Avatar';
import { IconHome, IconLogout } from '@/components/icons';

const inter = Inter({ subsets: ['latin'], display: 'swap' });

export const metadata: Metadata = { title: 'Ajaia Docs', description: 'Simple collaborative documents' };
export const dynamic = 'force-dynamic';

function Brand() {
  return (
    <Link href="/" className="brand">
      <span className="brand-logo" aria-hidden="true">A</span>
      <span>Ajaia Docs</span>
    </Link>
  );
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser().catch(() => null);
  return (
    <html lang="en">
      <body className={inter.className}>
        {user ? (
          <div className="shell">
            <aside className="sidebar">
              <div className="sidebar-top"><Brand /></div>
              <nav className="sidebar-nav" aria-label="Main">
                <Link href="/" className="nav-link"><IconHome /> Home</Link>
              </nav>
              <div className="sidebar-user">
                <Avatar id={user.id} name={user.name} />
                <div className="user-meta">
                  <span className="user-name">{user.name}</span>
                  <span className="user-email">{user.email}</span>
                </div>
                <form action={logout}>
                  <button type="submit" className="btn btn-ghost" aria-label="Log out">
                    <IconLogout /> Log out
                  </button>
                </form>
              </div>
            </aside>
            <div className="shell-main">
              <header className="mobile-bar">
                <Brand />
                <form action={logout}>
                  <button type="submit" className="btn btn-ghost" aria-label="Log out">
                    <IconLogout /> Log out
                  </button>
                </form>
              </header>
              <main className="main"><Providers>{children}</Providers></main>
            </div>
          </div>
        ) : (
          <main className="main-centered"><Providers>{children}</Providers></main>
        )}
      </body>
    </html>
  );
}
