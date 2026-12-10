/** Escape LIKE wildcards so user input is matched literally (pair with ESCAPE '\'). */
export function escapeLike(s: string): string {
  return s.replace(/[\\%_]/g, (c) => `\\${c}`);
}

export const MAX_QUERY = 100;

/** Appended to the list queries below when searching; $2 is `%${escapeLike(q)}%`. */
export const SEARCH_FILTER = ` AND (d.title ILIKE $2 ESCAPE '\\' OR d.content ILIKE $2 ESCAPE '\\')`;

export const OWNED_SQL = `SELECT d.id, d.title, d.updated_at FROM documents d WHERE d.owner_id = $1`;
export const SHARED_SQL = `SELECT d.id, d.title, d.updated_at, u.name AS owner_name, s.role
     FROM documents d JOIN shares s ON s.document_id = d.id JOIN neon_auth.user u ON u.id = d.owner_id
     WHERE s.user_id = $1`;
export const ORDER_SQL = ` ORDER BY d.updated_at DESC`;
