import Link from 'next/link';
import { IconLock } from '@/components/icons';

export default function NotFound() {
  return (
    <div className="page-center">
      <div className="card-center">
        <div className="lock-tile"><IconLock /></div>
        <h1>Document not found</h1>
        <p className="muted">It may have been removed, or the link is incorrect.</p>
        <Link href="/" className="btn">Back to Home</Link>
      </div>
    </div>
  );
}
