export type Doc = {
  id: string;
  owner_id: string;
  title?: string;
  content?: string;
};

export const MAX_CONTENT = 500_000;

export type Role = 'owner' | 'editor' | 'viewer';
export const SHARE_ROLES = ['viewer', 'editor'] as const;
export type ShareRole = (typeof SHARE_ROLES)[number];
export type Share = { user_id: string; role: ShareRole };

export function roleFor(doc: Doc, userId: string, shares: Share[]): Role | null {
  if (doc.owner_id === userId) return 'owner';
  return shares.find((s) => s.user_id === userId)?.role ?? null;
}

export function canAccess(doc: Doc, userId: string, shares: Share[]): boolean {
  return roleFor(doc, userId, shares) !== null;
}

export function canEdit(doc: Doc, userId: string, shares: Share[]): boolean {
  const role = roleFor(doc, userId, shares);
  return role === 'owner' || role === 'editor';
}

export function validateRole(r: unknown): ShareRole {
  if (r !== 'viewer' && r !== 'editor') throw new Error('Role must be viewer or editor');
  return r;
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
