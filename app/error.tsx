'use client';

import Link from 'next/link';
import { IconLock } from '@/components/icons';

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="page-center">
      <div className="card-center" role="alert">
        <div className="lock-tile"><IconLock /></div>
        <h1>Something went wrong</h1>
        <p className="muted">An unexpected error occurred. Please try again.</p>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-primary" onClick={() => reset()}>Try again</button>
          <Link href="/" className="btn">Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
