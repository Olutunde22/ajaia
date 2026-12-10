import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/user';
import { accessList, loadDoc } from '@/lib/api';
import { canEdit, canManage, roleFor } from '@/lib/access';
import { IconLock } from '@/components/icons';
import DocEditor from '@/components/DocEditor';

export const dynamic = 'force-dynamic';

export default async function DocPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const loaded = await loadDoc(id);
  if (!loaded) notFound();
  const { doc, shares } = loaded;
  if (!roleFor(doc, user.id, shares)) {
    return (
      <div className="page-center">
        <div className="card-center">
          <div className="lock-tile"><IconLock /></div>
          <h1>You don&apos;t have access to this document</h1>
          <p className="muted">Ask the owner to share it with you.</p>
          <Link href="/" className="btn">Back to Home</Link>
        </div>
      </div>
    );
  }
  const access = await accessList(id, doc.owner_id);
  return (
    <DocEditor
      doc={{ id: doc.id, title: doc.title, content: doc.content, updated_at: doc.updated_at }}
      isOwner={canManage(doc, user.id)}
      canEdit={canEdit(doc, user.id, shares)}
      initialAccess={access}
    />
  );
}
