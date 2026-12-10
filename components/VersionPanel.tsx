'use client';

import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/components/apiFetch';
import Spinner from '@/components/Spinner';
import { IconClose } from '@/components/icons';

type Version = { id: string; title: string; created_at: string; created_by_name: string | null };
type VersionFull = Version & { content: string };

export default function VersionPanel({
  docId,
  canEdit,
  onRestore,
  onClose,
}: {
  docId: string;
  canEdit: boolean;
  onRestore: (title: string, content: string, updatedAt: string) => void;
  onClose: () => void;
}) {
  const [preview, setPreview] = useState<string | null>(null);

  const { data: versions = [], isLoading, error } = useQuery({
    queryKey: ['versions', docId],
    queryFn: () => apiFetch<Version[]>(`/api/documents/${docId}/versions`),
  });

  const restore = useMutation({
    mutationFn: (versionId: string) =>
      apiFetch<{ ok: boolean; title: string; content: string; updated_at: string }>(
        `/api/documents/${docId}/versions/${versionId}/restore`,
        { method: 'POST' }
      ),
    onSuccess: (data) => {
      onRestore(data.title, data.content, data.updated_at);
      onClose();
    },
  });

  function when(s: string) {
    return new Date(s).toLocaleString();
  }

  return (
    <div>
      <div className="popover-head">
        <h2>Version history</h2>
        <button type="button" className="icon-btn" aria-label="Close version history" onClick={onClose}>
          <IconClose />
        </button>
      </div>
      {isLoading && <div style={{ padding: '12px 0' }}><Spinner /></div>}
      {error && <p className="error">{(error as Error).message}</p>}
      {!isLoading && versions.length === 0 && (
        <p className="muted" style={{ marginTop: 8 }}>No snapshots yet. Snapshots are saved automatically as you edit.</p>
      )}
      {restore.error && <p className="error" role="alert">{(restore.error as Error).message}</p>}
      <ul className="people" style={{ marginTop: 8 }}>
        {versions.map((v) => (
          <li key={v.id} className="person version-item" style={{ alignItems: 'flex-start', gap: 8 }}>
            <span className="user-meta" style={{ flex: 1 }}>
              <span className="user-name">{v.title}</span>
              <span className="user-email">{when(v.created_at)}{v.created_by_name ? ` · ${v.created_by_name}` : ''}</span>
            </span>
            <span className="person-actions" style={{ flexShrink: 0, gap: 4 }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setPreview(preview === v.id ? null : v.id)}
              >
                {preview === v.id ? 'Hide' : 'Preview'}
              </button>
              {canEdit && (
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={restore.isPending}
                  onClick={() => restore.mutate(v.id)}
                >
                  {restore.isPending && restore.variables === v.id ? <Spinner /> : 'Restore'}
                </button>
              )}
            </span>
            {preview === v.id && <VersionPreview docId={docId} versionId={v.id} />}
          </li>
        ))}
      </ul>
    </div>
  );
}

function VersionPreview({ docId, versionId }: { docId: string; versionId: string }) {
  const { data, isLoading } = useQuery({
    queryKey: ['version', docId, versionId],
    queryFn: () => apiFetch<VersionFull>(`/api/documents/${docId}/versions/${versionId}`),
  });

  if (isLoading) return <div style={{ width: '100%' }}><Spinner /></div>;
  if (!data) return null;

  return (
    <div
      className="version-preview"
      dangerouslySetInnerHTML={{ __html: data.content }}
    />
  );
}
