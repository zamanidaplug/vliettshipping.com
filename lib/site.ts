import { unstable_cache } from 'next/cache';
import { company } from './data';
import { sql } from './shipments';

// Editable site settings (admin → Contact details). Cached for 5 minutes and refreshed immediately when the admin saves.
const read = unstable_cache(async () => {
  try { const r = await sql`select value from settings where key = 'site'`; return (r[0]?.value ?? {}) as { phone?: string }; } catch { return {}; }
}, ['site-settings'], { tags: ['site'], revalidate: 300 });

export async function getCompany() {
  const s = await read();
  return { ...company, phone: s.phone?.trim() || company.phone };
}
export const putSite = (v: { phone: string }) => sql`insert into settings (key, value) values ('site', ${JSON.stringify(v)}::jsonb) on conflict (key) do update set value = excluded.value`;
export const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`;
