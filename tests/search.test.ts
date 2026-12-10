import { describe, it, expect } from 'vitest';
import { escapeLike } from '@/lib/search';

describe('escapeLike', () => {
  it('leaves plain text alone', () => expect(escapeLike('hello world')).toBe('hello world'));
  it('escapes %, _ and backslash', () => {
    expect(escapeLike('100%')).toBe('100\\%');
    expect(escapeLike('a_b')).toBe('a\\_b');
    expect(escapeLike('a\\b')).toBe('a\\\\b');
    expect(escapeLike('%_\\')).toBe('\\%\\_\\\\');
  });
});
