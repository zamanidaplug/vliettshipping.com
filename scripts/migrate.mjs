// Adds tables only (never touches existing rows). usage: node --env-file=.env.local scripts/migrate.mjs
import { neon } from '@neondatabase/serverless';
const sql = neon(process.env.DATABASE_URL);
await sql`create table if not exists messages (id serial primary key, name text not null, email text not null, phone text, subject text, message text not null, read boolean not null default false, created_at timestamptz not null default now())`;
await sql`create table if not exists settings (key text primary key, value jsonb not null)`;
console.log((await sql`select table_name from information_schema.tables where table_schema = 'public' order by 1`).map((r) => r.table_name).join(', '));
