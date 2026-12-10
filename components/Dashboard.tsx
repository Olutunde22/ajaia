'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/components/apiFetch';
import Spinner from '@/components/Spinner';
import { IconDoc, IconPlus, IconUpload } from '@/components/icons';

type Item = { id: string; title: string; updated_at: string; owner_name?: string; role?: 'viewer' | 'editor' };

function when(s: string) {
  return new Date(s).toLocaleString();
}

type Docs = { owned: Item[]; shared: Item[] };

export default function Dashboard({ initialData }: { initialData: Docs }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleSearch(value: string) {
    setQ(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setDebouncedQ(value.trim()), 300);
  }

  const { data, error: loadError, isFetching } = useQuery({
    queryKey: ['documents', debouncedQ],
    queryFn: () => apiFetch<Docs>(`/api/documents${debouncedQ ? `?q=${encodeURIComponent(debouncedQ)}` : ''}`),
    initialData: debouncedQ ? undefined : initialData,
  });
  const { owned, shared } = data ?? initialData;

  const createDoc = useMutation({
    mutationFn: () => apiFetch<{ id: string }>('/api/documents', { method: 'POST', body: JSON.stringify({}) }),
    onSuccess: (d) => router.push(`/docs/${d.id}`),
  });

  const importDoc = useMutation({
    mutationFn: (file: File) => {
      const fd = new FormData();
      fd.append('file', file);
      return apiFetch<{ id: string }>('/api/import', { method: 'POST', body: fd });
    },
    onSuccess: (d) => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      router.push(`/docs/${d.id}`);
    },
    onSettled: () => {
      if (fileRef.current) fileRef.current.value = '';
    },
  });

  const busy = createDoc.isPending || importDoc.isPending || createDoc.isSuccess || importDoc.isSuccess;
  const error = createDoc.error?.message || importDoc.error?.message || (loadError ? loadError.message : '');

  function create() {
    importDoc.reset();
    createDoc.mutate();
  }

  function upload(file: File) {
    createDoc.reset();
    importDoc.mutate(file);
  }

  const section = (
    label: string,
    items: Item[],
    isShared: boolean,
    empty: React.ReactNode
  ) => (
    <section className="section" aria-label={label}>
      <h2 className="section-label">
        {label} <span className="badge">{items.length}</span>
      </h2>
      {items.length === 0 ? (
        empty
      ) : (
        <ul className="doc-list">
          {items.map((d) => (
            <li key={d.id}>
              <Link href={`/docs/${d.id}`} className="doc-row">
                <span className={`doc-icon${isShared ? ' shared' : ''}`}><IconDoc /></span>
                <span className="doc-text">
                  <span className="doc-title">{d.title}</span>
                  <span className="doc-meta">
                    Edited {when(d.updated_at)}
                    {isShared && (
                      <>
                        <span>· Owner: {d.owner_name}</span>
                        <span className={`badge${d.role === 'viewer' ? '' : ' badge-accent'}`}>
                          {d.role === 'viewer' ? 'Viewer' : 'Editor'}
                        </span>
                      </>
                    )}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );

  return (
    <div className="dash">
      <div className="dash-header">
        <div>
          <h1>Home</h1>
          <p className="dash-sub">Documents you own and documents shared with you</p>
        </div>
        <div className="dash-actions">
          <label className="btn" aria-disabled={busy}>
            {importDoc.isPending ? <Spinner /> : <IconUpload />}
            {importDoc.isPending ? 'Importing…' : 'Import file'}
            <input
              ref={fileRef}
              type="file"
              accept=".txt,.md,.docx"
              hidden
              disabled={busy}
              onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
            />
          </label>
          <button className="btn btn-primary" onClick={create} disabled={busy}>
            {createDoc.isPending ? <Spinner /> : <IconPlus />}
            {createDoc.isPending ? 'Creating…' : 'New document'}
          </button>
        </div>
      </div>
      <div className="dash-search">
        <input
          className="input"
          type="search"
          placeholder="Search documents…"
          value={q}
          onChange={(e) => handleSearch(e.target.value)}
          aria-label="Search documents"
        />
        {isFetching && <Spinner />}
      </div>
      <p className="muted small dash-help">Supported: .txt, .md, .docx up to 2 MB — creates a new document</p>
      {error && <div className="alert" role="alert">{error}</div>}

      {section(
        'My documents',
        owned,
        false,
        <div className="empty">
          <span>{debouncedQ ? 'No documents match your search.' : 'You have no documents yet. Create one or import a file.'}</span>
          {!debouncedQ && <button className="btn btn-primary" onClick={create} disabled={busy}>Create your first document</button>}
        </div>
      )}
      {section('Shared with me', shared, true, <div className="empty">{debouncedQ ? 'No shared documents match your search.' : 'No documents have been shared with you.'}</div>)}
    </div>
  );
}
