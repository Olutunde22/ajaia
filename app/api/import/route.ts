import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/user';
import { query } from '@/lib/db';
import { err } from '@/lib/api';
import { fileToHtml, ImportError, MAX_UPLOAD } from '@/lib/import';
import { MAX_CONTENT, validateTitle } from '@/lib/access';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return err('Not signed in', 401);
  try {
    const form = await req.formData();
    const file = form.get('file');
    if (!(file instanceof File)) throw new ImportError('No file uploaded.');
    if (file.size > MAX_UPLOAD) throw new ImportError('File is too large (max 2 MB).');
    const { title, html } = await fileToHtml(file.name, Buffer.from(await file.arrayBuffer()));
    if (html.length > MAX_CONTENT) throw new ImportError('Imported content is too large.');
    let safeTitle: string;
    try {
      safeTitle = validateTitle(title.slice(0, 200));
    } catch {
      safeTitle = 'Untitled document';
    }
    const rows = await query<{ id: string }>(
      'INSERT INTO documents (owner_id, title, content) VALUES ($1, $2, $3) RETURNING id',
      [user.id, safeTitle, html]
    );
    return NextResponse.json({ id: rows[0].id });
  } catch (e) {
    if (e instanceof ImportError) return err(e.message, 400);
    console.error('Import failed', e);
    return err('Import failed. Please check the file and try again.', 500);
  }
}
