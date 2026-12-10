import { auth } from '@/lib/auth/server';

export type User = { id: string; name: string; email: string };

export async function getCurrentUser(): Promise<User | null> {
  const { data: session } = await auth.getSession();
  if (!session?.user) return null;
  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
  };
}
