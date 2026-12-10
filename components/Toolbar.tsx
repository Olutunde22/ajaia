'use client';

import type { Editor } from '@tiptap/react';

export default function Toolbar({ editor }: { editor: Editor | null }) {
  if (!editor) return null;
  const items: { label: string; active: boolean; run: () => void }[] = [
    { label: 'Bold', active: editor.isActive('bold'), run: () => editor.chain().focus().toggleBold().run() },
    { label: 'Italic', active: editor.isActive('italic'), run: () => editor.chain().focus().toggleItalic().run() },
    { label: 'Underline', active: editor.isActive('underline'), run: () => editor.chain().focus().toggleUnderline().run() },
    { label: 'H1', active: editor.isActive('heading', { level: 1 }), run: () => editor.chain().focus().toggleHeading({ level: 1 }).run() },
    { label: 'H2', active: editor.isActive('heading', { level: 2 }), run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { label: 'Bulleted list', active: editor.isActive('bulletList'), run: () => editor.chain().focus().toggleBulletList().run() },
    { label: 'Numbered list', active: editor.isActive('orderedList'), run: () => editor.chain().focus().toggleOrderedList().run() },
  ];
  return (
    <div className="toolbar" role="toolbar" aria-label="Formatting">
      {items.map((i) => (
        <button
          key={i.label}
          type="button"
          className={i.active ? 'active' : ''}
          aria-pressed={i.active}
          onMouseDown={(e) => e.preventDefault()}
          onClick={i.run}
        >
          {i.label}
        </button>
      ))}
    </div>
  );
}
