'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/components/apiFetch';

type Item = { id: string; title: string; updated_at: string; owner_name?: string; role?: 'viewer' | 'editor' };

function when(s: string) {
  return new Date(s).toLocaleString();
}

type Docs = { owned: Item[]; shared: Item[] };

export default function Dashboard({ initialData }: { initialData: Docs }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);

  const { data, error: loadError } = useQuery({
    queryKey: ['documents'],
    queryFn: () => apiFetch<Docs>('/api/documents'),
    initialData,
  });
  const { owned, shared } = data;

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

  return (
    <div className="card">
      <div className="actions">
        <button className="btn primary" onClick={create} disabled={busy}>New document</button>
        <label className="btn">
          Import file
          <input
            ref={fileRef}
            type="file"
            accept=".txt,.md,.docx"
            hidden
            disabled={busy}
            onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
          />
        </label>
      </div>
      <p className="muted small">Supported: .txt, .md, .docx up to 2 MB — creates a new document</p>
      {error && <p className="error" role="alert">{error}</p>}

      <h2>My documents</h2>
      {owned.length === 0 ? (
        <p className="muted">You have no documents yet. Create one or import a file.</p>
      ) : (
        <ul className="doc-list">
          {owned.map((d) => (
            <li key={d.id}>
              <Link href={`/docs/${d.id}`}>{d.title}</Link>
              <span className="muted small">{when(d.updated_at)}</span>
            </li>
          ))}
        </ul>
      )}

      <h2>Shared with me</h2>
      {shared.length === 0 ? (
        <p className="muted">No documents have been shared with you.</p>
      ) : (
        <ul className="doc-list">
          {shared.map((d) => (
            <li key={d.id}>
              <Link href={`/docs/${d.id}`}>{d.title}</Link>
              <span className="badge">Owner: {d.owner_name} · {d.role === 'viewer' ? 'Viewer' : 'Editor'}</span>
              <span className="muted small">{when(d.updated_at)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
