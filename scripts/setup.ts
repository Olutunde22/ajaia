import { config } from 'dotenv';
import { neon } from '@neondatabase/serverless';

config({ path: '.env.local' });

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set (.env.local)');
  const sql = neon(process.env.DATABASE_URL);

  await sql`CREATE TABLE IF NOT EXISTS users (
    id text primary key, name text not null, email text unique not null)`;
  await sql`CREATE TABLE IF NOT EXISTS documents (
    id uuid primary key default gen_random_uuid(),
    owner_id text not null references users(id),
    title text not null,
    content text not null default '',
    created_at timestamptz default now(),
    updated_at timestamptz default now())`;
  await sql`CREATE TABLE IF NOT EXISTS shares (
    document_id uuid references documents(id) on delete cascade,
    user_id text references users(id),
    primary key (document_id, user_id))`;

  await sql`CREATE TABLE IF NOT EXISTS document_versions (
    id uuid primary key default gen_random_uuid(),
    document_id uuid not null references documents(id) on delete cascade,
    title text not null,
    content text not null,
    created_by text references users(id),
    created_at timestamptz default now())`;
  await sql`CREATE INDEX IF NOT EXISTS document_versions_doc_created_idx
    ON document_versions (document_id, created_at desc)`;
  await sql`CREATE TABLE IF NOT EXISTS rate_limits (
    key text primary key, window_start timestamptz not null, count int not null)`;

  await sql`ALTER TABLE shares ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'editor'`;
  await sql`DO $$ BEGIN
    ALTER TABLE shares ADD CONSTRAINT shares_role_check CHECK (role IN ('viewer','editor'));
  EXCEPTION WHEN duplicate_object THEN NULL; END $$`;

  await sql`INSERT INTO users (id, name, email) VALUES
    ('alice','Alice','alice@ajaia.test'),
    ('bob','Bob','bob@ajaia.test'),
    ('carol','Carol','carol@ajaia.test')
    ON CONFLICT DO NOTHING`;

  const welcome =
    '<h1>Welcome to Ajaia Docs</h1>' +
    '<p>This is a <strong>bold</strong>, <em>italic</em> and <u>underlined</u> sample paragraph.</p>' +
    '<ul><li>Bulleted item one</li><li>Bulleted item two</li></ul>' +
    '<ol><li>Numbered item one</li><li>Numbered item two</li></ol>';
  await sql`INSERT INTO documents (id, owner_id, title, content)
    VALUES ('00000000-0000-0000-0000-000000000001','alice','Welcome to Ajaia Docs', ${welcome})
    ON CONFLICT DO NOTHING`;
  await sql`INSERT INTO shares (document_id, user_id, role)
    VALUES ('00000000-0000-0000-0000-000000000001','bob','editor') ON CONFLICT DO NOTHING`;

  console.log('Database ready.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
