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
import VersionPanel from '@/components/VersionPanel';
import Avatar from '@/components/Avatar';
import { TextLines } from '@/components/Skeletons';
import { IconDownload, IconHistory } from '@/components/icons';

type Status = 'saved' | 'saving' | 'error';

export default function DocEditor({
  doc,
  isOwner,
  canEdit,
  initialAccess,
}: {
  doc: { id: string; title: string; content: string; updated_at: string };
  isOwner: boolean;
  canEdit: boolean;
  initialAccess: Person[];
}) {
  const [status, setStatus] = useState<Status>('saved');
  const [conflict, setConflict] = useState(false);
  const [people, setPeople] = useState(initialAccess);
  const [shareOpen, setShareOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const historyRef = useRef<HTMLDivElement>(null);
  const shareRef = useRef<HTMLDivElement>(null);
  const [liveTitle, setLiveTitle] = useState(doc.title);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const titleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTitle = useRef(doc.title);
  const lastSavedAt = useRef(doc.updated_at);

  const {
    register,
    getValues,
    trigger,
    formState: { errors },
  } = useForm<{ title: string }>({ defaultValues: { title: doc.title }, mode: 'onChange' });

  const remove = useMutation({
    mutationFn: () => apiFetch(`/api/documents/${doc.id}`, { method: 'DELETE' }),
    onSuccess: () => window.location.assign('/'),
    onError: (e) => alert((e as Error).message),
  });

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
      timer.current = setTimeout(async () => {
        try {
          const current = await apiFetch<{ updated_at: string }>(`/api/documents/${doc.id}`);
          if (new Date(current.updated_at) > new Date(lastSavedAt.current)) {
            setConflict(true);
            setStatus('error');
            return;
          }
        } catch { /* network error — attempt save anyway */ }
        save.mutate(
          { content: editor.getHTML() },
          {
            onSuccess: (data) => {
              lastSavedAt.current = (data as { updated_at: string }).updated_at;
              setStatus('saved');
            },
            onError: () => setStatus('error'),
          }
        );
      }, 800);
    },
  });

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
    if (titleTimer.current) clearTimeout(titleTimer.current);
  }, []);

  useEffect(() => {
    if (!historyOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setHistoryOpen(false);
    const onDown = (e: MouseEvent) => {
      if (historyRef.current && !historyRef.current.contains(e.target as Node)) setHistoryOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [historyOpen]);

  useEffect(() => {
    if (!shareOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setShareOpen(false);
    const onDown = (e: MouseEvent) => {
      if (shareRef.current && !shareRef.current.contains(e.target as Node)) setShareOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [shareOpen]);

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

  const stack = people.slice(0, 4);
  const extra = people.length - stack.length;

  return (
    <div>
      {conflict && (
        <div className="conflict-banner" role="alert">
          <span>This document was edited by someone else. Your changes were not saved.</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-sm" onClick={() => window.location.reload()}>Reload</button>
            <button className="btn btn-ghost btn-sm" onClick={() => { setConflict(false); setStatus('saved'); }}>Dismiss</button>
          </div>
        </div>
      )}
      <div className="topbar">
        <div className="topbar-left">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span className="current">{liveTitle.trim() || 'Untitled'}</span>
          </nav>
          {canEdit ? (
            <span className={`status-pill${status === 'error' ? ' error-pill' : ''}`} role="status">
              <span className={`dot${status === 'saving' ? ' dot-saving' : status === 'error' ? ' dot-error' : ''}`} />
              {status === 'saved' ? 'Saved' : status === 'saving' ? 'Saving…' : 'Error saving — retrying on next edit'}
            </span>
          ) : (
            <span className="badge">View only</span>
          )}
        </div>
        <div className="topbar-right">
          <div className="avatar-stack hide-sm" aria-label="People with access">
            {stack.map((p) => (
              <Avatar key={p.id} id={p.id} name={p.name} size={24} title={`${p.name} (${p.email})`} />
            ))}
            {extra > 0 && <span className="avatar-more" title={`${extra} more`}>+{extra}</span>}
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => editor && downloadMarkdown(getValues('title'), editor.getHTML())}
            disabled={!editor}
          >
            <IconDownload /> <span className="hide-sm">Download .md</span>
          </button>
          <button type="button" className="btn" onClick={() => window.print()} disabled={!editor}>
            <span className="hide-sm">Export </span>PDF
          </button>
          {isOwner && (
            <button
              type="button"
              className="btn"
              style={{ color: 'var(--danger)' }}
              disabled={remove.isPending}
              onClick={() => {
                if (confirm('Delete this document for everyone? This cannot be undone.')) remove.mutate();
              }}
            >
              {remove.isPending ? 'Deleting…' : 'Delete'}
            </button>
          )}
          <div className="share-wrap" ref={historyRef}>
            <button
              type="button"
              className="btn"
              aria-expanded={historyOpen}
              aria-haspopup="dialog"
              onClick={() => { setHistoryOpen((o) => !o); setShareOpen(false); }}
            >
              <IconHistory /> <span className="hide-sm">History</span>
            </button>
            {historyOpen && (
              <div className="popover" role="dialog" aria-label="Version history" style={{ width: 420 }}>
                <VersionPanel
                  docId={doc.id}
                  canEdit={canEdit}
                  onRestore={(title, content, updatedAt) => {
                    editor?.commands.setContent(content);
                    lastTitle.current = title;
                    setLiveTitle(title);
                    lastSavedAt.current = updatedAt;
                    setConflict(false);
                    setStatus('saved');
                  }}
                  onClose={() => setHistoryOpen(false)}
                />
              </div>
            )}
          </div>
          <div className="share-wrap" ref={shareRef}>
            <button
              type="button"
              className="btn btn-primary"
              aria-expanded={shareOpen}
              aria-haspopup="dialog"
              onClick={() => setShareOpen((o) => !o)}
            >
              Share
            </button>
            {shareOpen && (
              <div className="popover" role="dialog" aria-label="Share document">
                <SharePanel
                  docId={doc.id}
                  isOwner={isOwner}
                  people={people}
                  onChange={setPeople}
                  title={liveTitle.trim() || undefined}
                  onClose={() => setShareOpen(false)}
                />
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="page-wrap">
        <div className="page">
          <input
            className="title-input"
            placeholder="Untitled"
            {...titleField}
            onChange={(e) => {
              titleField.onChange(e);
              setLiveTitle(e.target.value);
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
          {editor ? <EditorContent editor={editor} /> : <TextLines />}
        </div>
      </div>
    </div>
  );
}
