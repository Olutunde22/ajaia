import { describe, it, expect } from 'vitest';
import { canAccess, canEdit, canManage, roleFor, validateRole, validateTitle } from '@/lib/access';

const doc = { id: 'd1', owner_id: 'alice' };

const shares: { user_id: string; role: 'viewer' | 'editor' }[] = [
  { user_id: 'bob', role: 'editor' },
  { user_id: 'dave', role: 'viewer' },
];

describe('access', () => {
  it('owner can access, edit and manage', () => {
    expect(canAccess(doc, 'alice', [])).toBe(true);
    expect(canEdit(doc, 'alice', [])).toBe(true);
    expect(canManage(doc, 'alice')).toBe(true);
  });
  it('editor can access and edit but not manage', () => {
    expect(canAccess(doc, 'bob', shares)).toBe(true);
    expect(canEdit(doc, 'bob', shares)).toBe(true);
    expect(canManage(doc, 'bob')).toBe(false);
  });
  it('viewer can access but not edit or manage', () => {
    expect(canAccess(doc, 'dave', shares)).toBe(true);
    expect(canEdit(doc, 'dave', shares)).toBe(false);
    expect(canManage(doc, 'dave')).toBe(false);
  });
  it('stranger has none', () => {
    expect(roleFor(doc, 'carol', shares)).toBeNull();
    expect(canAccess(doc, 'carol', shares)).toBe(false);
    expect(canEdit(doc, 'carol', shares)).toBe(false);
    expect(canManage(doc, 'carol')).toBe(false);
  });
});

describe('validateRole', () => {
  it('accepts viewer and editor', () => {
    expect(validateRole('viewer')).toBe('viewer');
    expect(validateRole('editor')).toBe('editor');
  });
  it('rejects owner and admin', () => {
    expect(() => validateRole('owner')).toThrow('Role must be viewer or editor');
    expect(() => validateRole('admin')).toThrow();
  });
});

describe('validateTitle', () => {
  it('trims', () => expect(validateTitle('  Hello  ')).toBe('Hello'));
  it('rejects empty', () => {
    expect(() => validateTitle('   ')).toThrow();
    expect(() => validateTitle(undefined)).toThrow();
  });
  it('rejects 201 chars', () => {
    expect(() => validateTitle('a'.repeat(201))).toThrow();
    expect(validateTitle('a'.repeat(200))).toHaveLength(200);
  });
});
