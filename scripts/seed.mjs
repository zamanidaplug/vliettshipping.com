// usage: node --env-file=.env.local scripts/seed.mjs
import { neon } from '@neondatabase/serverless';
import { randomBytes, scryptSync } from 'node:crypto';
const sql = neon(process.env.DATABASE_URL);
await sql`create table if not exists shipments (code text primary key, data jsonb not null, created_at timestamptz default now())`;
const demo = {
  code: 'VSC-2026-201650', mode: 'AIR', date: '2026-10-25', eta: '2026-10-29', amount: '€250.00', payment: 'Paid', notes: '',
  checkpoints: [{ at: '2026-10-25T09:00', location: 'East Stroudsburg, PA', status: 'Picked up', note: 'Collected from sender', lat: 41.0, lng: -75.19 }, { at: '2026-10-25T18:30', location: 'Philadelphia, PA', status: 'In Transit', lat: 39.95, lng: -75.17 }], status: 'In Transit',
  origin: { country: 'USA', region: 'Pennsylvania', label: 'East Stroudsburg', lat: 41.0, lng: -75.19 },
  dest: { country: 'USA', region: 'New York', label: 'Brooklyn', lat: 40.65, lng: -73.95 },
  to: { name: 'Darnell Pauley', address: '564 Saint Johns Pl Brooklyn, NY 11238', city: 'New York', country: 'USA', phone: '646-288-6061' },
  from: { name: 'Sandra monching', address: 'Pennsylvania East Stroudsburg, Pennsylvania, USA' },
  pieces: 1, weight: '2 kg', pkg: 'Parcel', reference: 'INV-2026-8217', contents: 'German Shepherd Puppy',
};
await sql`insert into shipments (code, data) values (${demo.code}, ${JSON.stringify(demo)}::jsonb) on conflict (code) do update set data = excluded.data`;
await sql`create table if not exists admins (id int primary key default 1 check (id = 1), email text not null, password_hash text not null)`;
if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
  const salt = randomBytes(16);
  const hash = salt.toString('hex') + ':' + scryptSync(process.env.ADMIN_PASSWORD, salt, 64).toString('hex');
  await sql`insert into admins (id, email, password_hash) values (1, ${process.env.ADMIN_EMAIL.toLowerCase()}, ${hash}) on conflict (id) do nothing`;
}
console.log(await sql`select code, data->>'status' as status from shipments`);
