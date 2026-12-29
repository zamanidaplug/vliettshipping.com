import { neon } from '@neondatabase/serverless';

export type Place = { country: string; region: string; label: string; lat: number; lng: number };
export type Checkpoint = { at: string; location: string; status: string; note?: string; lat?: number; lng?: number };
export type Shipment = {
  code: string; mode: 'AIR' | 'SEA' | 'ROAD'; date: string; status: string;
  origin: Place; dest: Place;
  to: { name: string; address: string; city: string; country: string; phone: string };
  from: { name: string; address: string };
  pieces: number; weight: string; pkg: string; reference: string; contents: string;
  eta?: string; amount?: string; payment?: 'Unpaid' | 'Partial' | 'Paid'; notes?: string; // notes + amount are admin-only
  checkpoints?: Checkpoint[];
};

export const STATUSES = ['Booked', 'Picked up', 'In Transit', 'Customs', 'Out for Delivery', 'Delivered', 'On Hold'];

export const sql = neon(process.env.DATABASE_URL!);

export async function getShipment(code: string): Promise<Shipment | undefined> {
  const rows = await sql`select data from shipments where lower(code) = lower(${code.trim()})`;
  return rows[0]?.data as Shipment | undefined;
}

export async function listShipments(): Promise<Shipment[]> {
  return (await sql`select data from shipments order by created_at desc`).map((r) => r.data as Shipment);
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
