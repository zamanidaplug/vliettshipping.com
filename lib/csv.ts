import Papa from 'papaparse';
import type { Shipment } from './shipments';

// origin = sender location, destination = delivery address (any free text; the map pin is found automatically on import)
export const COLS = ['code', 'mode', 'status', 'from_name', 'from_email', 'from_phone', 'origin', 'to_name', 'to_phone', 'to_email', 'destination',
  'pkg', 'qty', 'weight', 'contents', 'amount', 'payment', 'notes'] as const;

const safe = (v: unknown) => { const t = String(v ?? ''); return /^[=+\-@\t\r]/.test(t) ? `'${t}` : t; }; // stop spreadsheet formula injection

export const toCsv = (list: Shipment[]) => Papa.unparse({ fields: [...COLS], data: list.map((s) => [
  s.code, s.mode, s.status, s.from.name, s.from.email, s.from.phone, s.origin.label, s.to.name, s.to.phone, s.to.email, s.dest.label,
  s.pkg, s.qty, s.weight, s.contents, s.amount, s.payment, s.notes].map(safe)) });

export const templateCsv = () => Papa.unparse({ fields: [...COLS], data: [['', 'AIR', 'Booked', 'Sender BV', 'sender@example.com', '', 'Rhoon, Netherlands', 'Jane Doe', '+1 212 555 0100', 'jane@example.com', '1 Main St, New York, USA',
  'Parcel', 1, '2 kg', 'Documents', '', 'Unpaid', '']] });

export const parseCsv = (text: string) => Papa.parse<Record<string, string>>(text.replace(/^\uFEFF/, ''), { header: true, skipEmptyLines: true, transformHeader: (h) => h.trim().toLowerCase() }).data;
