import { marked } from 'marked';
import mammoth from 'mammoth';

export const ALLOWED = ['.txt', '.md', '.docx'];
export const MAX_UPLOAD = 2 * 1024 * 1024;

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function fileToHtml(
  name: string,
  buf: Buffer
): Promise<{ title: string; html: string }> {
  const dot = name.lastIndexOf('.');
  const ext = dot >= 0 ? name.slice(dot).toLowerCase() : '';
  if (!ALLOWED.includes(ext)) throw new Error('Unsupported file type. Use .txt, .md or .docx.');
  if (buf.length > MAX_UPLOAD) throw new Error('File is too large (max 2 MB).');
  if (buf.length === 0) throw new Error('File is empty.');
  const title = name.slice(0, dot).trim() || 'Untitled document';

  let html: string;
  if (ext === '.txt') {
    const text = buf.toString('utf8').replace(/\r\n?/g, '\n');
    html = text
      .split(/\n\s*\n/)
      .map((b) => b.trim())
      .filter(Boolean)
      .map((b) => `<p>${escapeHtml(b).replace(/\n/g, '<br>')}</p>`)
      .join('');
  } else if (ext === '.md') {
    html = await marked.parse(buf.toString('utf8'));
  } else {
    const res = await mammoth.convertToHtml({ buffer: buf });
    html = res.value;
  }
  return { title, html };
}
