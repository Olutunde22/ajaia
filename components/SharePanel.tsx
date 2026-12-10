'use client';

import { useState } from 'react';

export type Person = { id: string; name: string; email: string; is_owner: boolean };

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
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [busy, setBusy] = useState(false);
  const owner = people.find((p) => p.is_owner);

  async function share(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setOk('');
    setBusy(true);
    try {
      const r = await fetch(`/api/documents/${docId}/share`, {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Could not share');
      onChange(d);
      setOk(`Shared with ${email.trim()}`);
      setEmail('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside className="share">
      <h3>People with access</h3>
      <ul>
        {people.map((p) => (
          <li key={p.id}>
            {p.name} <span className="muted small">{p.email}</span>
            {p.is_owner && <span className="badge">Owner</span>}
          </li>
        ))}
      </ul>
      {isOwner ? (
        <form onSubmit={share}>
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button className="btn primary" type="submit" disabled={busy}>Share</button>
          <p className="muted small">Try bob@ajaia.test or carol@ajaia.test</p>
          {error && <p className="error" role="alert">{error}</p>}
          {ok && <p className="success">{ok}</p>}
        </form>
      ) : (
        <p className="muted">Shared with you by {owner?.name ?? 'the owner'}</p>
      )}
    </aside>
  );
}
