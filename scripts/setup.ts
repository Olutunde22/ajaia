import { config } from 'dotenv';
import { neon } from '@neondatabase/serverless';

config({ path: '.env.local' });

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set (.env.local)');

const sql = neon(process.env.DATABASE_URL);

async function main() {
  await sql`CREATE TABLE IF NOT EXISTS documents (
    id uuid primary key default gen_random_uuid(),
    owner_id text not null,
    title text not null,
    content text not null default '',
    created_at timestamptz default now(),
    updated_at timestamptz default now())`;

  await sql`CREATE TABLE IF NOT EXISTS shares (
    document_id uuid references documents(id) on delete cascade,
    user_id text not null,
    role text not null default 'editor',
    primary key (document_id, user_id),
    constraint shares_role_check check (role in ('viewer','editor')))`;

  await sql`CREATE TABLE IF NOT EXISTS document_versions (
    id uuid primary key default gen_random_uuid(),
    document_id uuid not null references documents(id) on delete cascade,
    title text not null,
    content text not null,
    created_by text,
    created_at timestamptz default now())`;

  await sql`CREATE INDEX IF NOT EXISTS document_versions_doc_created_idx
    ON document_versions (document_id, created_at desc)`;

  await sql`CREATE TABLE IF NOT EXISTS rate_limits (
    key text primary key, window_start timestamptz not null, count int not null)`;

  console.log('Database ready.');
}

main().catch((e) => { console.error(e); process.exit(1); });
