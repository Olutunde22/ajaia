'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { authClient } from '@/lib/auth/client';

type SignInFields = { email: string; password: string };
type SignUpFields = { name: string; email: string; password: string; confirm: string };

function SignInForm({ onSwitch }: { onSwitch: () => void }) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignInFields>();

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
    <>
      <h1>Sign in</h1>
      <form onSubmit={onSubmit} noValidate className="auth-form">
        <input
          className="input"
          type="email"
          placeholder="Email"
          autoComplete="email"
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
          {...register('password', { required: 'Password is required' })}
        />
        {errors.password && <p className="error" role="alert">{errors.password.message}</p>}
        {errors.root && <p className="error" role="alert">{errors.root.message}</p>}
        <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <p className="muted" style={{ marginTop: 16, textAlign: 'center', fontSize: 13 }}>
        No account?{' '}
        <button type="button" className="btn btn-ghost btn-sm" onClick={onSwitch}>
          Sign up
        </button>
      </p>
    </>
  );
}

function SignUpForm({ onSwitch }: { onSwitch: () => void }) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignUpFields>();

  const onSubmit = handleSubmit(async ({ name, email, password }) => {
    const { error } = await authClient.signUp.email({ name, email, password });
    if (error) {
      setError('root', { message: error.message ?? 'Could not create account.' });
    } else {
      router.push('/');
      router.refresh();
    }
  });

  return (
    <>
      <h1>Create account</h1>
      <form onSubmit={onSubmit} noValidate className="auth-form">
        <input
          className="input"
          type="text"
          placeholder="Full name"
          autoComplete="name"
          {...register('name', { required: 'Name is required' })}
        />
        {errors.name && <p className="error" role="alert">{errors.name.message}</p>}
        <input
          className="input"
          type="email"
          placeholder="Email"
          autoComplete="email"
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
          autoComplete="new-password"
          {...register('password', {
            required: 'Password is required',
            minLength: { value: 8, message: 'Password must be at least 8 characters' },
          })}
        />
        {errors.password && <p className="error" role="alert">{errors.password.message}</p>}
        <input
          className="input"
          type="password"
          placeholder="Confirm password"
          autoComplete="new-password"
          {...register('confirm', {
            required: 'Please confirm your password',
            validate: (v) => v === watch('password') || 'Passwords do not match',
          })}
        />
        {errors.confirm && <p className="error" role="alert">{errors.confirm.message}</p>}
        {errors.root && <p className="error" role="alert">{errors.root.message}</p>}
        <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="muted" style={{ marginTop: 16, textAlign: 'center', fontSize: 13 }}>
        Already have an account?{' '}
        <button type="button" className="btn btn-ghost btn-sm" onClick={onSwitch}>
          Sign in
        </button>
      </p>
    </>
  );
}

export default function LoginPage() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  return (
    <div className="login-card">
      <div className="brand">
        <span className="brand-logo" aria-hidden="true">A</span>
        <span>Ajaia Docs</span>
      </div>
      {mode === 'signin'
        ? <SignInForm onSwitch={() => setMode('signup')} />
        : <SignUpForm onSwitch={() => setMode('signin')} />}
    </div>
  );
}
