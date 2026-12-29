import { unstable_cache } from 'next/cache';
import { company } from './data';
import { sql } from './shipments';

export type SiteSettings = { phone?: string; address?: string; lat?: number; lng?: number };
const DEFAULT_PIN = { lat: 51.8625, lng: 4.4141 }; // Rhoon, used until the admin sets a location

// Editable site settings (admin → Contact details). Cached for 5 minutes and refreshed immediately when the admin saves.
const read = unstable_cache(async () => {
  try { const r = await sql`select value from settings where key = 'site'`; return (r[0]?.value ?? {}) as SiteSettings; } catch { return {} as SiteSettings; }
}, ['site-settings'], { tags: ['site'], revalidate: 300 });

export async function getCompany() {
  const s = await read();
  return { ...company, phone: s.phone?.trim() || company.phone, address: s.address?.trim() || company.address, lat: s.lat ?? DEFAULT_PIN.lat, lng: s.lng ?? DEFAULT_PIN.lng };
}
export const putSite = (v: SiteSettings) => sql`insert into settings (key, value) values ('site', ${JSON.stringify(v)}::jsonb) on conflict (key) do update set value = settings.value || excluded.value`;
/** Cleans a phone number typed or pasted in any common format (fancy dashes, non-breaking spaces, dots, slashes, "ext."). Returns null if it is not a plausible number (6-15 digits). */
export function normalizePhone(raw: string): string | null {
  const t = raw.replace(/[\u2010-\u2015\u2212]/g, '-').replace(/[\u00a0\u2000-\u200b\u202f]/g, ' ').replace(/\s+/g, ' ').trim();
  const m = t.match(/^(\+?[\d\s().\/-]+?)(\s*(?:ext\.?|x)\s*\d{1,6})?$/i);
  if (!m) return null;
  const digits = m[1].replace(/\D/g, '').length;
  return digits >= 6 && digits <= 15 ? t : null;
}
/** tel: link: keeps only + and digits of the main number (an extension is not dialable in a plain link). */
export const telHref = (phone: string) => `tel:${phone.split(/\s*(?:ext\.?|x)\s*\d/i)[0].replace(/[^+\d]/g, '')}`;
