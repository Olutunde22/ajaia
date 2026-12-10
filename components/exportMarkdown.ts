import TurndownService from 'turndown';

export function htmlToMarkdown(html: string): string {
  const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-' });
  // Turndown pads list markers to a tab stop ("-   a"); use a single space.
  return td.turndown(html).replace(/^(\s*(?:-|\d+\.))\s{2,}/gm, '$1 ');
}

export function downloadMarkdown(title: string, html: string) {
  const name = title.replace(/[^A-Za-z0-9 _-]/g, '').trim() || 'document';
  const blob = new Blob([htmlToMarkdown(html)], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${name}.md`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
