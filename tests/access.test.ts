import { describe, it, expect } from 'vitest';
import { canAccess, canManage, validateTitle } from '@/lib/access';

const doc = { id: 'd1', owner_id: 'alice' };

describe('access', () => {
  it('owner can access and manage', () => {
    expect(canAccess(doc, 'alice', [])).toBe(true);
    expect(canManage(doc, 'alice')).toBe(true);
  });
  it('shared user can access but not manage', () => {
    expect(canAccess(doc, 'bob', ['bob'])).toBe(true);
    expect(canManage(doc, 'bob')).toBe(false);
  });
  it('stranger has neither', () => {
    expect(canAccess(doc, 'carol', ['bob'])).toBe(false);
    expect(canManage(doc, 'carol')).toBe(false);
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
