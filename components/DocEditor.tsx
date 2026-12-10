'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { apiFetch } from '@/components/apiFetch';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Toolbar from '@/components/Toolbar';
import { downloadMarkdown } from '@/components/exportMarkdown';
import SharePanel, { type Person } from '@/components/SharePanel';

type Status = 'saved' | 'saving' | 'error';

export default function DocEditor({
  doc,
  isOwner,
  canEdit,
  initialAccess,
}: {
  doc: { id: string; title: string; content: string };
  isOwner: boolean;
  canEdit: boolean;
  initialAccess: Person[];
}) {
  const [status, setStatus] = useState<Status>('saved');
  const [people, setPeople] = useState(initialAccess);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const titleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTitle = useRef(doc.title);

  const {
    register,
    getValues,
    trigger,
    formState: { errors },
  } = useForm<{ title: string }>({ defaultValues: { title: doc.title }, mode: 'onChange' });

  const save = useMutation({
    mutationFn: (body: { title?: string; content?: string }) =>
      apiFetch(`/api/documents/${doc.id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  });

  const titleMutation = useMutation({
    mutationFn: (title: string) =>
      apiFetch(`/api/documents/${doc.id}`, { method: 'PATCH', body: JSON.stringify({ title }) }),
  });

  const editor = useEditor({
    extensions: [StarterKit, Underline],
    content: doc.content,
    immediatelyRender: false,
    editable: canEdit,
    onUpdate: ({ editor }) => {
      if (!canEdit) return;
      setStatus('saving');
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        save.mutate(
          { content: editor.getHTML() },
          { onSuccess: () => setStatus('saved'), onError: () => setStatus('error') }
        );
      }, 800);
    },
  });

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
    if (titleTimer.current) clearTimeout(titleTimer.current);
  }, []);

  async function saveTitle() {
    const value = getValues('title');
    if (!canEdit || !(await trigger('title')) || value.trim() === lastTitle.current) return;
    setStatus('saving');
    titleMutation.mutate(value, {
      onSuccess: () => {
        lastTitle.current = value.trim();
        setStatus('saved');
      },
      onError: () => setStatus('error'),
    });
  }

  const titleField = register('title', {
    required: 'Title is required',
    maxLength: { value: 200, message: 'Title must be 200 characters or fewer' },
    validate: (v) => v.trim().length > 0 || 'Title is required',
  });
  const titleError = errors.title?.message || (titleMutation.isError ? titleMutation.error.message : '');

  return (
    <div>
      <div className="doc-top">
        <Link href="/">&larr; All documents</Link>
        <span>
          <button
            type="button"
            className="btn"
            onClick={() => editor && downloadMarkdown(getValues('title'), editor.getHTML())}
            disabled={!editor}
          >
            Download .md
          </button>{' '}
          {canEdit ? (
            <span className={`status ${status}`}>
              {status === 'saved' ? 'Saved' : status === 'saving' ? 'Saving…' : 'Error saving — retrying on next edit'}
            </span>
          ) : (
            <span className="badge">View only</span>
          )}
        </span>
      </div>
      <div className="doc-layout">
        <div className="doc-main">
          <input
            className="title-input"
            {...titleField}
            onChange={(e) => {
              titleField.onChange(e);
              if (titleTimer.current) clearTimeout(titleTimer.current);
              titleTimer.current = setTimeout(saveTitle, 800);
            }}
            onBlur={(e) => {
              titleField.onBlur(e);
              if (titleTimer.current) clearTimeout(titleTimer.current);
              saveTitle();
            }}
            readOnly={!canEdit}
            aria-label="Document title"
          />
          {titleError && <p className="error" role="alert">{titleError}</p>}
          {canEdit && <Toolbar editor={editor} />}
          <div className="page">
            <EditorContent editor={editor} />
          </div>
        </div>
        <SharePanel docId={doc.id} isOwner={isOwner} people={people} onChange={setPeople} />
      </div>
    </div>
  );
}
