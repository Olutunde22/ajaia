import { marked } from 'marked';
import mammoth from 'mammoth';
import JSZip from 'jszip';

export const ALLOWED = ['.txt', '.md', '.docx'];
export const MAX_UPLOAD = 2 * 1024 * 1024;
export const MAX_DOCX_UNCOMPRESSED = 20 * 1024 * 1024;
const MAX_DOCX_ENTRIES = 2000;

export class ImportError extends Error {}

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
  if (!ALLOWED.includes(ext)) throw new ImportError('Unsupported file type. Use .txt, .md or .docx.');
  if (buf.length > MAX_UPLOAD) throw new ImportError('File is too large (max 2 MB).');
  if (buf.length === 0) throw new ImportError('File is empty.');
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
    let zip: JSZip;
    try {
      zip = await JSZip.loadAsync(buf);
    } catch {
      throw new ImportError('Could not read this .docx file.');
    }
    const entries = Object.values(zip.files).filter((f) => !f.dir);
    if (entries.length > MAX_DOCX_ENTRIES) {
      throw new ImportError('This .docx contains too many files and cannot be imported.');
    }
    // Header sizes are attacker-controlled, so count real inflated bytes and abort early.
    let total = 0;
    for (const f of entries) {
      await new Promise<void>((resolve, reject) => {
        const stream = (
          f as unknown as { internalStream(t: 'uint8array'): JSZip.JSZipStreamHelper<Uint8Array> }
        ).internalStream('uint8array');
        stream
          .on('data', (chunk) => {
            total += chunk.length;
            if (total > MAX_DOCX_UNCOMPRESSED) {
              stream.pause();
              reject(new ImportError('This .docx expands to more than 20 MB and cannot be imported.'));
            }
          })
          .on('error', () => reject(new ImportError('Could not read this .docx file.')))
          .on('end', () => resolve())
          .resume();
      });
    }
    try {
      const res = await mammoth.convertToHtml({ buffer: buf });
      html = res.value;
    } catch {
      throw new ImportError('Could not read this .docx file.');
    }
  }
  return { title, html };
}
