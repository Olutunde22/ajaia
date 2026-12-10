import sanitizeHtml from 'sanitize-html';

// Allowlist matching the TipTap StarterKit + Underline schema.
const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    'p', 'br', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'strong', 'b', 'em', 'i', 'u', 's',
    'code', 'pre', 'blockquote', 'ul', 'ol', 'li', 'hr',
  ],
  allowedAttributes: { ol: ['start', 'type'], code: ['class'] },
  allowedClasses: { code: ['language-*'] },
  allowedSchemes: [],
  allowProtocolRelative: false,
  disallowedTagsMode: 'discard',
};

export function sanitizeDocHtml(html: string): string {
  return sanitizeHtml(html, OPTIONS);
}
