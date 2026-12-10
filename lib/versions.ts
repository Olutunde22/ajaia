import { query } from '@/lib/db';

export const MAX_VERSIONS = 50;

/** Snapshot a doc's title+content. When throttled, skips if a version exists from the last 2 minutes. */
export async function snapshotVersion(
  docId: string,
  title: string,
  content: string,
  userId: string,
  throttle: boolean
) {
  await query(
    `INSERT INTO document_versions (document_id, title, content, created_by)
     SELECT $1, $2, $3, $4
     WHERE NOT ($5::boolean AND EXISTS (
       SELECT 1 FROM document_versions WHERE document_id = $1 AND created_at > now() - interval '2 minutes'))`,
    [docId, title, content, userId, throttle]
  );
  await query(
    `DELETE FROM document_versions WHERE document_id = $1 AND id NOT IN (
       SELECT id FROM document_versions WHERE document_id = $1 ORDER BY created_at DESC LIMIT ${MAX_VERSIONS})`,
    [docId]
  );
}
