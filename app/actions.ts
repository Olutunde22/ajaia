'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { query } from '@/lib/db';

export async function login(formData: FormData) {
  const id = String(formData.get('id') ?? '');
  const rows = await query('SELECT id FROM users WHERE id = $1', [id]);
  if (!rows[0]) redirect('/login');
  (await cookies()).set('uid', id, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: process.env.NODE_ENV === 'production',
  });
  redirect('/');
}

export async function logout() {
  (await cookies()).delete('uid');
  redirect('/login');
}
