'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/components/apiFetch';
import Avatar from '@/components/Avatar';
import Spinner from '@/components/Spinner';
import { IconClose } from '@/components/icons';

export type Person = { id: string; name: string; email: string; is_owner: boolean; role: 'owner' | 'viewer' | 'editor' };
type ShareRole = 'viewer' | 'editor';

export default function SharePanel({
  docId,
  isOwner,
  people,
  onChange,
  title,
  onClose,
}: {
  docId: string;
  isOwner: boolean;
  people: Person[];
  onChange: (p: Person[]) => void;
  title?: string;
  onClose?: () => void;
}) {
  const queryClient = useQueryClient();
  const [ok, setOk] = useState('');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<{ email: string; role: ShareRole }>({ defaultValues: { email: '', role: 'editor' } });
  const owner = people.find((p) => p.is_owner);

  const share = useMutation({
    mutationFn: (v: { email: string; role: ShareRole }) =>
      apiFetch<Person[]>(`/api/documents/${docId}/share`, { method: 'POST', body: JSON.stringify(v) }),
    onSuccess: (data, { email }) => {
      queryClient.setQueryData(['access', docId], data);
      onChange(data);
      setOk(`Shared with ${email.trim()}`);
      reset();
    },
  });

  const remove = useMutation({
    mutationFn: (userId: string) =>
      apiFetch<Person[]>(`/api/documents/${docId}/share`, { method: 'DELETE', body: JSON.stringify({ userId }) }),
    onSuccess: (data) => {
      queryClient.setQueryData(['access', docId], data);
      onChange(data);
      setOk('');
    },
  });

  const onSubmit = handleSubmit((values) => {
    setOk('');
    remove.reset();
    share.mutate(values);
  });

  return (
    <div className="share">
      <div className="popover-head">
        <h2>{title ? `Share \u201c${title}\u201d` : 'Share'}</h2>
        {onClose && (
          <button type="button" className="icon-btn" aria-label="Close share panel" onClick={onClose}>
            <IconClose />
          </button>
        )}
      </div>
      {isOwner ? (
        <form onSubmit={onSubmit} noValidate>
          <div className="share-form-row">
            <input
              type="email"
              className="input"
              placeholder="Email address"
              aria-label="Email address"
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
              })}
            />
            <select className="select" aria-label="Role" {...register('role')}>
              <option value="viewer">Viewer</option>
              <option value="editor">Editor</option>
            </select>
            <button className="btn btn-primary" style={{ height: 36 }} type="submit" disabled={share.isPending}>
              {share.isPending ? <><Spinner /> Sharing…</> : 'Share'}
            </button>
          </div>
          {errors.email && <p className="error" role="alert">{errors.email.message}</p>}
          <p className="share-hint">Enter the email of another registered user.</p>
          {(share.error || remove.error) && (
            <p className="error" role="alert">{(share.error || remove.error)?.message}</p>
          )}
          {ok && <p className="success">{ok}</p>}
        </form>
      ) : (
        <p className="muted">Shared with you by {owner?.name ?? 'the owner'}</p>
      )}
      <h3 className="people-label">People with access</h3>
      <ul className="people">
        {people.map((p) => (
          <li key={p.id} className="person">
            <Avatar id={p.id} name={p.name} />
            <span className="user-meta">
              <span className="user-name">{p.name}</span>
              <span className="user-email">{p.email}</span>
            </span>
            {p.is_owner ? (
              <span className="person-role">Owner</span>
            ) : isOwner ? (
              <span className="person-actions">
                <select
                  className="select compact"
                  aria-label={`Role for ${p.name}`}
                  value={p.role}
                  disabled={share.isPending || remove.isPending}
                  onChange={(e) => {
                    setOk('');
                    remove.reset();
                    share.mutate({ email: p.email, role: e.target.value as ShareRole });
                  }}
                >
                  <option value="viewer">Viewer</option>
                  <option value="editor">Editor</option>
                </select>
                <button
                  type="button"
                  className="btn btn-ghost btn-danger btn-sm"
                  disabled={remove.isPending || share.isPending}
                  onClick={() => {
                    share.reset();
                    setOk('');
                    remove.mutate(p.id);
                  }}
                >
                  {remove.isPending && remove.variables === p.id ? <Spinner /> : null}
                  Remove
                </button>
              </span>
            ) : (
              <span className="person-role">{p.role === 'viewer' ? 'Viewer' : 'Editor'}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
