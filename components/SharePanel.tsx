'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/components/apiFetch';

export type Person = { id: string; name: string; email: string; is_owner: boolean; role: 'owner' | 'viewer' | 'editor' };
type ShareRole = 'viewer' | 'editor';

export default function SharePanel({
  docId,
  isOwner,
  people,
  onChange,
}: {
  docId: string;
  isOwner: boolean;
  people: Person[];
  onChange: (p: Person[]) => void;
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
    <aside className="share">
      <h3>People with access</h3>
      <ul>
        {people.map((p) => (
          <li key={p.id}>
            {p.name} <span className="muted small">{p.email}</span>
            {p.is_owner ? (
              <span className="badge">Owner</span>
            ) : isOwner ? (
              <>
                {' '}
                <select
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
                </select>{' '}
                <button
                  type="button"
                  className="btn"
                  disabled={remove.isPending}
                  onClick={() => {
                    share.reset();
                    setOk('');
                    remove.mutate(p.id);
                  }}
                >
                  Remove
                </button>
              </>
            ) : (
              <span className="badge">{p.role === 'viewer' ? 'Viewer' : 'Editor'}</span>
            )}
          </li>
        ))}
      </ul>
      {isOwner ? (
        <form onSubmit={onSubmit} noValidate>
          <input
            type="email"
            placeholder="Email address"
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
            })}
          />
          <select aria-label="Role" {...register('role')}>
            <option value="viewer">Viewer</option>
            <option value="editor">Editor</option>
          </select>
          {errors.email && <p className="error" role="alert">{errors.email.message}</p>}
          <button className="btn primary" type="submit" disabled={share.isPending}>Share</button>
          <p className="muted small">Try bob@ajaia.test or carol@ajaia.test</p>
          {(share.error || remove.error) && (
            <p className="error" role="alert">{(share.error || remove.error)?.message}</p>
          )}
          {ok && <p className="success">{ok}</p>}
        </form>
      ) : (
        <p className="muted">Shared with you by {owner?.name ?? 'the owner'}</p>
      )}
    </aside>
  );
}
