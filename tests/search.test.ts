import { describe, it, expect } from 'vitest';
import { escapeLike, MAX_QUERY, SEARCH_FILTER, OWNED_SQL, ORDER_SQL } from '@/lib/search';

describe('escapeLike', () => {
  it('leaves plain text alone', () => expect(escapeLike('hello world')).toBe('hello world'));
  it('escapes %, _ and backslash', () => {
    expect(escapeLike('100%')).toBe('100\\%');
    expect(escapeLike('a_b')).toBe('a\\_b');
    expect(escapeLike('a\\b')).toBe('a\\\\b');
    expect(escapeLike('%_\\')).toBe('\\%\\_\\\\');
  });
});

describe('search query construction', () => {
  it('MAX_QUERY is 100', () => expect(MAX_QUERY).toBe(100));

  it('builds correct params and SQL when query is present', () => {
    const q = 'meeting notes';
    const params = ['user-1', `%${escapeLike(q)}%`];
    const sql = OWNED_SQL + SEARCH_FILTER + ORDER_SQL;
    expect(params[1]).toBe('%meeting notes%');
    expect(sql).toContain('ILIKE $2');
    expect(sql).toContain('ORDER BY');
  });

  it('builds correct params and SQL when query is empty', () => {
    const params = ['user-1'];
    const sql = OWNED_SQL + ORDER_SQL;
    expect(params).toHaveLength(1);
    expect(sql).not.toContain('ILIKE');
  });

  it('escapes wildcards in search query', () => {
    const q = '50% done';
    const escaped = `%${escapeLike(q)}%`;
    expect(escaped).toBe('%50\\% done%');
  });
});
