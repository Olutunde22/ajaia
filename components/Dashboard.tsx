'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

type Item = { id: string; title: string; updated_at: string; owner_name?: string };

function when(s: string) {
  return new Date(s).toLocaleString();
}

export default function Dashboard() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [owned, setOwned] = useState<Item[]>([]);
  const [shared, setShared] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch('/api/documents')
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Failed to load documents');
        setOwned(d.owned);
        setShared(d.shared);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function create() {
    setError('');
    setBusy(true);
    try {
      const r = await fetch('/api/documents', { method: 'POST', body: JSON.stringify({}) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Could not create document');
      router.push(`/docs/${d.id}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  async function upload(file: File) {
    setError('');
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const r = await fetch('/api/import', { method: 'POST', body: fd });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Import failed');
      router.push(`/docs/${d.id}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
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
      {loading ? <p className="muted">Loading…</p> : owned.length === 0 ? (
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
      {loading ? null : shared.length === 0 ? (
        <p className="muted">No documents have been shared with you.</p>
      ) : (
        <ul className="doc-list">
          {shared.map((d) => (
            <li key={d.id}>
              <Link href={`/docs/${d.id}`}>{d.title}</Link>
              <span className="badge">Owner: {d.owner_name}</span>
              <span className="muted small">{when(d.updated_at)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
