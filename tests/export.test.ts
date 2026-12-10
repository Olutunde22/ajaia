import { describe, it, expect } from 'vitest';
import { htmlToMarkdown } from '@/components/exportMarkdown';

describe('htmlToMarkdown', () => {
  it('converts headings, bold and lists', () => {
    const md = htmlToMarkdown('<h1>T</h1><p><strong>b</strong></p><ul><li>a</li></ul><ol><li>x</li></ol>');
    expect(md).toContain('# T');
    expect(md).toContain('**b**');
    expect(md).toContain('- a');
    expect(md).toContain('1. x');
  });
});
