import { describe, it, expect } from 'vitest';
import JSZip from 'jszip';
import { fileToHtml, ImportError } from '@/lib/import';

describe('fileToHtml', () => {
  it('escapes html and builds paragraphs from txt', async () => {
    const { title, html } = await fileToHtml(
      'notes.txt',
      Buffer.from('<script>alert(1)</script>\nline two\n\nSecond para')
    );
    expect(title).toBe('notes');
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('<script>');
    expect(html).toBe('<p>&lt;script&gt;alert(1)&lt;/script&gt;<br>line two</p><p>Second para</p>');
  });
  it('converts markdown headings', async () => {
    const { html } = await fileToHtml('doc.md', Buffer.from('# Title\n\ntext'));
    expect(html).toContain('<h1>Title</h1>');
  });
  it('rejects unsupported types', async () => {
    await expect(fileToHtml('a.pdf', Buffer.from('x'))).rejects.toThrow('Unsupported file type');
  });
  it('rejects empty files', async () => {
    await expect(fileToHtml('a.txt', Buffer.alloc(0))).rejects.toThrow('empty');
  });
  it('rejects a non-zip .docx', async () => {
    await expect(fileToHtml('a.docx', Buffer.from('not a zip'))).rejects.toThrow();
  });
  it('throws ImportError for unsupported types', async () => {
    const p = fileToHtml('a.pdf', Buffer.from('x'));
    await expect(p).rejects.toBeInstanceOf(ImportError);
  });
  it('throws ImportError for a corrupt .docx', async () => {
    const p = fileToHtml('a.docx', Buffer.from('not a zip'));
    await expect(p).rejects.toBeInstanceOf(ImportError);
    await expect(p).rejects.toThrow('Could not read this .docx file.');
  });
  it('rejects a .docx that expands beyond 20 MB', async () => {
    const zip = new JSZip();
    zip.file('word/document.xml', 'a'.repeat(21 * 1024 * 1024));
    const buf = await zip.generateAsync({
      type: 'nodebuffer',
      compression: 'DEFLATE',
    });
    expect(buf.length).toBeLessThan(2 * 1024 * 1024);
    const p = fileToHtml('bomb.docx', buf);
    await expect(p).rejects.toBeInstanceOf(ImportError);
    await expect(p).rejects.toThrow('20 MB');
  });
  it('rejects a .docx whose headers understate the uncompressed size', async () => {
    const zip = new JSZip();
    zip.file('word/document.xml', 'a'.repeat(21 * 1024 * 1024));
    const buf = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
    // Patch uncompressed size (local header offset 22, central directory offset 24) to 100.
    for (let i = 0; i < buf.length - 4; i++) {
      const sig = buf.readUInt32LE(i);
      if (sig === 0x04034b50) buf.writeUInt32LE(100, i + 22);
      else if (sig === 0x02014b50) buf.writeUInt32LE(100, i + 24);
    }
    const p = fileToHtml('lying.docx', buf);
    await expect(p).rejects.toBeInstanceOf(ImportError);
    await expect(p).rejects.toThrow("20 MB");
  });
});
