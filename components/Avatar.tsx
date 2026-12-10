const PALETTE = [
  ['#e0e7ff', '#4338ca'],
  ['#d1fae5', '#047857'],
  ['#fef3c7', '#b45309'],
  ['#fce7f3', '#be185d'],
  ['#e0f2fe', '#0369a1'],
  ['#ede9fe', '#6d28d9'],
];

function colorFor(id: string) {
  const key = id.toLowerCase();
  if (key.includes('alice')) return PALETTE[0];
  if (key.includes('bob')) return PALETTE[1];
  if (key.includes('carol')) return PALETTE[2];
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

export default function Avatar({
  id,
  name,
  size = 32,
  title,
}: {
  id: string;
  name: string;
  size?: 24 | 32;
  title?: string;
}) {
  const [bg, fg] = colorFor(id + name);
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
  return (
    <span
      className={`avatar avatar-${size}`}
      style={{ background: bg, color: fg }}
      title={title ?? name}
      aria-hidden="true"
    >
      {initials || '?'}
    </span>
  );
}
