'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Toolbar from '@/components/Toolbar';
import SharePanel, { type Person } from '@/components/SharePanel';

type Status = 'saved' | 'saving' | 'error';

export default function DocEditor({
  doc,
  isOwner,
  initialAccess,
}: {
  doc: { id: string; title: string; content: string };
  isOwner: boolean;
  initialAccess: Person[];
}) {
  const [title, setTitle] = useState(doc.title);
  const [titleError, setTitleError] = useState('');
  const [status, setStatus] = useState<Status>('saved');
  const [people, setPeople] = useState(initialAccess);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const titleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTitle = useRef(doc.title);

  async function patch(body: { title?: string; content?: string }) {
    const r = await fetch(`/api/documents/${doc.id}`, { method: 'PATCH', body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'Save failed');
  }

  const editor = useEditor({
    extensions: [StarterKit, Underline],
    content: doc.content,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      setStatus('saving');
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(async () => {
        try {
          await patch({ content: editor.getHTML() });
          setStatus('saved');
        } catch {
          setStatus('error');
        }
      }, 800);
    },
  });

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
    if (titleTimer.current) clearTimeout(titleTimer.current);
  }, []);

  async function saveTitle(value: string) {
    if (value.trim() === lastTitle.current) {
      setTitleError('');
      return;
    }
    setStatus('saving');
    try {
      await patch({ title: value });
      lastTitle.current = value.trim();
      setTitleError('');
      setStatus('saved');
    } catch (e) {
      setTitleError((e as Error).message);
      setStatus('error');
    }
  }

  function onTitleChange(v: string) {
    setTitle(v);
    if (titleTimer.current) clearTimeout(titleTimer.current);
    titleTimer.current = setTimeout(() => saveTitle(v), 800);
  }

  function onTitleBlur() {
    if (titleTimer.current) clearTimeout(titleTimer.current);
    saveTitle(title);
  }

  return (
    <div>
      <div className="doc-top">
        <Link href="/">&larr; All documents</Link>
        <span className={`status ${status}`}>
          {status === 'saved' ? 'Saved' : status === 'saving' ? 'Saving…' : 'Error saving — retrying on next edit'}
        </span>
      </div>
      <div className="doc-layout">
        <div className="doc-main">
          <input
            className="title-input"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            onBlur={onTitleBlur}
            aria-label="Document title"
          />
          {titleError && <p className="error" role="alert">{titleError}</p>}
          <Toolbar editor={editor} />
          <div className="page">
            <EditorContent editor={editor} />
          </div>
        </div>
        <SharePanel docId={doc.id} isOwner={isOwner} people={people} onChange={setPeople} />
      </div>
    </div>
  );
}
