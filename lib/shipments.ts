import { neon } from '@neondatabase/serverless';

// origin = the sender's location, dest = the delivery address; both are free text pinned on the map.
export type Place = { label: string; lat: number; lng: number; country?: string; city?: string };
export type Checkpoint = { at: string; location: string; status: string; note?: string; lat?: number; lng?: number };
export type Shipment = {
  code: string; mode: 'AIR' | 'SEA' | 'ROAD'; date: string; status: string;
  origin: Place; dest: Place;
  from: { name: string; email: string; phone?: string };
  to: { name: string; phone: string; email: string };
  qty?: number; weight?: string; pkg?: string; contents?: string; // package details are all optional
  amount?: string; payment?: 'Unpaid' | 'Partial' | 'Paid'; notes?: string; // notes + amount are admin-only
  checkpoints?: Checkpoint[];
};

// short place name for maps and labels (the city when known, else the first part of the address)
export const short = (p: Place) => p.city || p.label.split(',')[0].trim();

// Shipments saved before the form was rebuilt had split address fields; fold them into the new shape on read.
function norm(d: any): Shipment {
  if (d.to && 'address' in d.to) {
    const j = (...a: (string | undefined)[]) => a.filter(Boolean).join(', ');
    d.dest = { ...d.dest, city: d.dest.label, label: j(d.to.address, d.to.city, d.to.country) || d.dest.label };
    d.origin = { ...d.origin, city: d.origin.label, label: j(d.from?.address, d.origin.label, d.origin.country) };
    d.qty ??= d.pieces;
  }
  d.from = { email: '', ...d.from }; d.to = { email: '', ...d.to };
  return d;
}

export { STATUSES } from './statuses';

export const sql = neon(process.env.DATABASE_URL!);

export async function getShipment(code: string): Promise<Shipment | undefined> {
  const rows = await sql`select data from shipments where lower(code) = lower(${code.trim()})`;
  return rows[0] ? norm(rows[0].data) : undefined;
}

export async function listShipments(): Promise<Shipment[]> {
  return (await sql`select data from shipments order by created_at desc`).map((r) => norm(r.data));
}

export async function putShipment(s: Shipment) {
  await sql`insert into shipments (code, data) values (${s.code}, ${JSON.stringify(s)}::jsonb) on conflict (code) do update set data = excluded.data`;
}

export const removeShipment = (code: string) => sql`delete from shipments where code = ${code}`;

export const newCode = () => `VSC-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900000) + 100000)}`;

// dates are stored as ISO (yyyy-mm-dd, or a datetime for checkpoints); legacy "25 Oct 2026" strings still parse
export function fmtDate(s?: string, time = false) {
  const d = s ? new Date(s) : undefined;
  if (!d || isNaN(+d)) return s ?? '';
  const o: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC', ...(time && { hour: '2-digit', minute: '2-digit' }) };
  return d.toLocaleString('en-GB', o);
}
export const toISODate = (s?: string) => (s && /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : '');

// how far along the route the parcel is, by status (0 = origin, 1 = delivered)
export const progress = (status: string) => ({ Booked: 0, 'Picked up': 0.1, 'In Transit': 0.5, Customs: 0.6, 'Out for Delivery': 0.85, Delivered: 1 } as Record<string, number>)[status] ?? 0.5;
