'use client';

import type { ReactNode } from 'react';
import type { Editor } from '@tiptap/react';
import { IconBullets, IconNumbered } from '@/components/icons';

type Item = { label: string; icon: ReactNode; active: boolean; run: () => void };

export default function Toolbar({ editor }: { editor: Editor | null }) {
  if (!editor) return null;
  const groups: Item[][] = [
    [
      { label: 'H1', icon: 'H1', active: editor.isActive('heading', { level: 1 }), run: () => editor.chain().focus().toggleHeading({ level: 1 }).run() },
      { label: 'H2', icon: 'H2', active: editor.isActive('heading', { level: 2 }), run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    ],
    [
      { label: 'Bold', icon: <b>B</b>, active: editor.isActive('bold'), run: () => editor.chain().focus().toggleBold().run() },
      { label: 'Italic', icon: <i style={{ fontFamily: 'serif' }}>I</i>, active: editor.isActive('italic'), run: () => editor.chain().focus().toggleItalic().run() },
      { label: 'Underline', icon: <u>U</u>, active: editor.isActive('underline'), run: () => editor.chain().focus().toggleUnderline().run() },
    ],
    [
      { label: 'Bulleted list', icon: <IconBullets />, active: editor.isActive('bulletList'), run: () => editor.chain().focus().toggleBulletList().run() },
      { label: 'Numbered list', icon: <IconNumbered />, active: editor.isActive('orderedList'), run: () => editor.chain().focus().toggleOrderedList().run() },
    ],
  ];
  return (
    <div className="toolbar" role="toolbar" aria-label="Formatting">
      {groups.map((g, gi) => (
        <span key={gi} style={{ display: 'contents' }}>
          {gi > 0 && <span className="sep" aria-hidden="true" />}
          {g.map((i) => (
            <button
              key={i.label}
              type="button"
              className={i.active ? 'active' : ''}
              aria-pressed={i.active}
              aria-label={i.label}
              title={i.label}
              onMouseDown={(e) => e.preventDefault()}
              onClick={i.run}
            >
              {i.icon}
            </button>
          ))}
        </span>
      ))}
    </div>
  );
}
