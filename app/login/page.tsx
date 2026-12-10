'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { authClient } from '@/lib/auth/client';

type Fields = { email: string; password: string };

export default function LoginPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Fields>();

  const onSubmit = handleSubmit(async ({ email, password }) => {
    const { error } = await authClient.signIn.email({ email, password });
    if (error) {
      setError('root', { message: error.message ?? 'Invalid email or password.' });
    } else {
      router.push('/');
      router.refresh();
    }
  });

  return (
    <div className="login-card">
      <div className="brand">
        <span className="brand-logo" aria-hidden="true">A</span>
        <span>Ajaia Docs</span>
      </div>
      <h1>Sign in</h1>
      <form onSubmit={onSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 20 }}>
        <input
          className="input"
          type="email"
          placeholder="Email"
          autoComplete="email"
          style={{ width: '100%' }}
          {...register('email', {
            required: 'Email is required',
            pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
          })}
        />
        {errors.email && <p className="error" role="alert">{errors.email.message}</p>}
        <input
          className="input"
          type="password"
          placeholder="Password"
          autoComplete="current-password"
          style={{ width: '100%' }}
          {...register('password', { required: 'Password is required' })}
        />
        {errors.password && <p className="error" role="alert">{errors.password.message}</p>}
        {errors.root && <p className="error" role="alert">{errors.root.message}</p>}
        <button className="btn btn-primary" type="submit" disabled={isSubmitting} style={{ marginTop: 4 }}>
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}
