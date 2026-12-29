'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { geocode } from '@/lib/geocode';
import { parseCsv } from '@/lib/csv';
import { putWidget, type Widget } from '@/lib/widget';
import { normalizePhone, putSite } from '@/lib/site';
import { revalidateTag } from 'next/cache';
import { getShipment, newCode, putShipment, sql, STATUSES, type Place, type Shipment } from '@/lib/shipments';

const str = (f: FormData, k: string) => String(f.get(k) ?? '').trim();

// ---- inbox ----
export async function setRead(f: FormData) {
  await requireAdmin();
  await sql`update messages set read = ${str(f, 'read') === '1'} where id = ${+str(f, 'id')}`;
  revalidatePath('/admin', 'layout');
}
export async function markAllRead() { await requireAdmin(); await sql`update messages set read = true where not read`; revalidatePath('/admin', 'layout'); }
export async function deleteMessage(f: FormData) { await requireAdmin(); await sql`delete from messages where id = ${+str(f, 'id')}`; revalidatePath('/admin', 'layout'); }

// ---- chat widget ----
export async function saveWidget(f: FormData) {
  await requireAdmin();
  const w: Widget = {
    enabled: str(f, 'enabled') === 'on',
    type: str(f, 'type') === 'embed' ? 'embed' : 'whatsapp',
    position: str(f, 'position') === 'left' ? 'left' : 'right',
    whatsapp: { number: str(f, 'wa_number').replace(/[^\d]/g, ''), message: str(f, 'wa_message').slice(0, 300) },
    embed: String(f.get('embed') ?? '').trim().slice(0, 10000),
  };
  if (w.enabled && w.type === 'whatsapp' && w.whatsapp.number.length < 7) redirect('/admin/widget?err=' + encodeURIComponent('Enter the WhatsApp number with country code, e.g. 31612345678.'));
  if (w.enabled && w.type === 'embed' && !/<script/i.test(w.embed)) redirect('/admin/widget?err=' + encodeURIComponent('Paste the full embed code from your chat provider (it should contain a <script> tag).'));
  await putWidget(w);
  redirect('/admin/widget?saved=1');
}

// ---- contact details shown on the website ----
export async function saveSite(f: FormData) {
  await requireAdmin();
  const phone = normalizePhone(str(f, 'phone')), address = str(f, 'address'), prev = str(f, 'prev_address');
  if (!phone) redirect('/admin/site?err=' + encodeURIComponent('Enter a valid phone number (6–15 digits), in any format, e.g. +1 (509) 299-8735 or +31 97 010 2111.'));
  if (address.length < 5) redirect('/admin/site?err=' + encodeURIComponent('Enter the office address.'));
  let lat = parseFloat(str(f, 'lat')), lng = parseFloat(str(f, 'lng'));
  if (address !== prev || isNaN(lat) || isNaN(lng)) { // a new address is looked up on the map; unchanged address keeps the pin (and any manual fix)
    const g = await geocode(address);
    if (!g) redirect('/admin/site?err=' + encodeURIComponent('Could not find that address on the map. Try adding the city and country, or enter latitude and longitude yourself.'));
    ({ lat, lng } = g!);
  }
  await putSite({ phone, address, lat, lng });
  revalidateTag('site', { expire: 0 });
  revalidatePath('/', 'layout');
  redirect('/admin/site?saved=1');
}

// ---- bulk actions on the shipment list ----
const codes = (f: FormData) => f.getAll('codes').map(String).filter(Boolean);
export async function bulkStatus(f: FormData) {
  await requireAdmin();
  const list = codes(f), status = str(f, 'status');
  if (!list.length) redirect('/admin?err=' + encodeURIComponent('Select at least one shipment.'));
  if (!STATUSES.includes(status)) redirect('/admin?err=' + encodeURIComponent('Choose a status.'));
  await sql`update shipments set data = jsonb_set(data, '{status}', to_jsonb(${status}::text)) where code = any(${list})`;
  revalidatePath('/admin');
  redirect(`/admin?ok=${encodeURIComponent(`Status set to "${status}" on ${list.length} shipment(s).`)}`);
}
export async function bulkDelete(f: FormData) {
  await requireAdmin();
  const list = codes(f);
  if (!list.length) redirect('/admin?err=' + encodeURIComponent('Select at least one shipment.'));
  await sql`delete from shipments where code = any(${list})`;
  revalidatePath('/admin');
  redirect(`/admin?ok=${encodeURIComponent(`Deleted ${list.length} shipment(s).`)}`);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---- CSV import ----
export async function importCsv(f: FormData) {
  await requireAdmin();
  const file = f.get('file');
  if (!(file instanceof File) || !file.size) redirect('/admin/import?err=' + encodeURIComponent('Choose a CSV file.'));
  if ((file as File).size > 1_000_000) redirect('/admin/import?err=' + encodeURIComponent('File too large (1 MB max).'));
  const rows = parseCsv(await (file as File).text());
  if (!rows.length) redirect('/admin/import?err=' + encodeURIComponent('The file has no rows.'));
  if (rows.length > 100) redirect('/admin/import?err=' + encodeURIComponent('Maximum 100 rows per import.'));

  const cache = new Map<string, Place | undefined>();
  const place = async (label: string | undefined, old?: Place) => {
    const q = (label ?? '').trim();
    if (!q || q === old?.label) return old;
    if (!cache.has(q)) { if (cache.size) await sleep(1100); const g = await geocode(q); cache.set(q, g && { label: q, lat: g.lat, lng: g.lng, country: g.country, city: g.city }); }
    return cache.get(q);
  };

  let done = 0; const problems: string[] = [];
  for (const [i, r] of rows.entries()) {
    const n = i + 2; // spreadsheet row number (header is row 1)
    try {
      const old = r.code ? await getShipment(r.code) : undefined;
      const origin = await place(r.origin, old?.origin), dest = await place(r.destination, old?.dest);
      if (!origin || !dest) { problems.push(`row ${n}: origin or destination not found on the map`); continue; }
      if (!(r.to_name || old) || !(r.from_name || old)) { problems.push(`row ${n}: from_name and to_name are required`); continue; }
      const pick = (v: string | undefined, o: string | undefined) => (v !== undefined && v !== '' ? v : (o ?? ''));
      const s: Shipment = {
        code: old?.code ?? newCode(), mode: (['AIR', 'SEA', 'ROAD'].includes((r.mode ?? '').toUpperCase()) ? r.mode.toUpperCase() : old?.mode ?? 'AIR') as Shipment['mode'],
        date: old?.date ?? new Date().toISOString().slice(0, 10), status: STATUSES.includes(r.status) ? r.status : old?.status ?? 'Booked',
        origin, dest,
        from: { name: pick(r.from_name, old?.from.name), email: pick(r.from_email, old?.from.email), phone: pick(r.from_phone, old?.from.phone) },
        to: { name: pick(r.to_name, old?.to.name), phone: pick(r.to_phone, old?.to.phone), email: pick(r.to_email, old?.to.email) },
        qty: parseInt(r.qty) > 0 ? parseInt(r.qty) : old?.qty, weight: pick(r.weight, old?.weight), pkg: pick(r.pkg, old?.pkg), contents: pick(r.contents, old?.contents),
        amount: pick(r.amount, old?.amount), payment: (['Unpaid', 'Partial', 'Paid'].includes(r.payment) ? r.payment : old?.payment ?? 'Unpaid') as Shipment['payment'], notes: pick(r.notes, old?.notes),
        checkpoints: old?.checkpoints ?? [],
      };
      await putShipment(s);
      done++;
    } catch { problems.push(`row ${n}: could not be saved`); }
  }
  revalidatePath('/admin');
  redirect(`/admin/import?done=${done}&problems=${encodeURIComponent(problems.slice(0, 15).join('; '))}`);
}
