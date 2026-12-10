'use client';

import { useFormStatus } from 'react-dom';
import Avatar from '@/components/Avatar';
import Spinner from '@/components/Spinner';
import { IconChevronRight } from '@/components/icons';

export default function LoginRow({ id, name, email }: { id: string; name: string; email: string }) {
  const { pending, data } = useFormStatus();
  const clicked = pending && data?.get('id') === id;
  return (
    <button type="submit" name="id" value={id} className="login-row" disabled={pending}>
      <Avatar id={id} name={name} />
      <span className="user-meta">
        <span className="user-name">{name}</span>
        <span className="user-email">{email}</span>
      </span>
      <span className="chev">{clicked ? <Spinner /> : <IconChevronRight />}</span>
    </button>
  );
}
