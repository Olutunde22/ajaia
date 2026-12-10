export type Doc = {
  id: string;
  owner_id: string;
  title?: string;
  content?: string;
};

export const MAX_CONTENT = 500_000;

export function canAccess(doc: Doc, userId: string, sharedUserIds: string[]): boolean {
  return doc.owner_id === userId || sharedUserIds.includes(userId);
}

export function canManage(doc: Doc, userId: string): boolean {
  return doc.owner_id === userId;
}

export function validateTitle(t: unknown): string {
  if (typeof t !== 'string') throw new Error('Title must be a string');
  const title = t.trim();
  if (!title) throw new Error('Title cannot be empty');
  if (title.length > 200) throw new Error('Title must be 200 characters or fewer');
  return title;
}
