import Papa from 'papaparse';
import type { Shipment } from './shipments';

export const COLS = ['code', 'mode', 'date', 'status', 'eta', 'pieces', 'weight', 'pkg', 'reference', 'contents',
  'origin_country', 'origin_region', 'origin_label', 'origin_lat', 'origin_lng', 'dest_country', 'dest_region', 'dest_label', 'dest_lat', 'dest_lng',
  'to_name', 'to_address', 'to_city', 'to_country', 'to_phone', 'from_name', 'from_address', 'amount', 'payment', 'notes'] as const;

const safe = (v: unknown) => { const t = String(v ?? ''); return /^[=+\-@\t\r]/.test(t) ? `'${t}` : t; }; // stop spreadsheet formula injection

export const toCsv = (list: Shipment[]) => Papa.unparse({ fields: [...COLS], data: list.map((s) => [
  s.code, s.mode, s.date, s.status, s.eta, s.pieces, s.weight, s.pkg, s.reference, s.contents,
  s.origin.country, s.origin.region, s.origin.label, s.origin.lat, s.origin.lng, s.dest.country, s.dest.region, s.dest.label, s.dest.lat, s.dest.lng,
  s.to.name, s.to.address, s.to.city, s.to.country, s.to.phone, s.from.name, s.from.address, s.amount, s.payment, s.notes].map(safe)) });

export const templateCsv = () => Papa.unparse({ fields: [...COLS], data: [['', 'AIR', '2026-12-30', 'Booked', '2027-01-05', 1, '2 kg', 'Parcel', 'INV-1', 'Documents',
  'Netherlands', 'South Holland', 'Rotterdam', '', '', 'USA', 'New York', 'New York', '', '', 'Jane Doe', '1 Main St', 'New York', 'USA', '123456', 'Sender BV', 'Rhoon, NL', '', 'Unpaid', '']] });

export const parseCsv = (text: string) => Papa.parse<Record<string, string>>(text.replace(/^\uFEFF/, ''), { header: true, skipEmptyLines: true, transformHeader: (h) => h.trim().toLowerCase() }).data;
