import { describe, it, expect } from 'vitest';
import { sanitizeDocHtml } from '@/lib/sanitize';

describe('sanitizeDocHtml', () => {
  it('strips script tags and their contents', () => {
    expect(sanitizeDocHtml('<p>hi</p><script>alert(1)</script>')).toBe('<p>hi</p>');
  });
  it('strips event handler attributes', () => {
    expect(sanitizeDocHtml('<p onclick="x()" onerror="y()">hi</p>')).toBe('<p>hi</p>');
  });
  it('removes links with javascript: hrefs but keeps text', () => {
    const out = sanitizeDocHtml('<a href="javascript:alert(1)">click</a>');
    expect(out).toBe('click');
  });
  it('removes img and iframe', () => {
    expect(sanitizeDocHtml('<img src=x onerror=alert(1)>')).toBe('');
    expect(sanitizeDocHtml('<iframe src="https://evil.test"></iframe>')).toBe('');
  });
  it('strips style attributes', () => {
    expect(sanitizeDocHtml('<p style="color:red">hi</p>')).toBe('<p>hi</p>');
  });
  it('keeps supported formatting', () => {
    const html =
      '<h1>T</h1><p><strong>b</strong><em>i</em><u>u</u></p><ul><li>a</li></ul><ol><li>b</li></ol>';
    expect(sanitizeDocHtml(html)).toBe(html);
  });
  it('keeps ol start', () => {
    expect(sanitizeDocHtml('<ol start="3"><li>x</li></ol>')).toBe('<ol start="3"><li>x</li></ol>');
  });
  it('keeps language class on code only', () => {
    expect(sanitizeDocHtml('<pre><code class="language-js evil">x</code></pre>')).toBe(
      '<pre><code class="language-js">x</code></pre>'
    );
  });
});
