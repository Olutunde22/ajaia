import { describe, it, expect } from 'vitest';
import { fileToHtml } from '@/lib/import';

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
});
