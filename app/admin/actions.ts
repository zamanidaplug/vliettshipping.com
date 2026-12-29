'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { checkLogin, endSession, hashPassword, requireAdmin, setAdmin, startSession, verifyPassword } from '@/lib/auth';
import { getShipment, newCode, putShipment, removeShipment, type Checkpoint, type Place, type Shipment } from '@/lib/shipments';
import { sql } from '@/lib/shipments';

const str = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
const back = (path: string, err: string): never => redirect(`${path}?err=${encodeURIComponent(err)}`);

export async function login(f: FormData) {
  const a = await checkLogin(str(f, 'email'), String(f.get('password') ?? ''));
  if (!a) back('/admin/login', 'Wrong email or password.');
  await startSession(a!);
  redirect('/admin');
}
export async function logout() { await endSession(); redirect('/admin/login'); }

// Looks a place name up on OpenStreetMap Nominatim; undefined if not found.
async function geocode(q: string) {
  const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`, { headers: { 'User-Agent': 'shipping-admin/1.0' } }).then((x) => x.json()).catch(() => []);
  return r[0] ? { lat: +r[0].lat, lng: +r[0].lon } : undefined;
}

// Blank coordinates are looked up from the place name.
async function place(f: FormData, p: 'origin' | 'dest'): Promise<Place> {
  const base = { country: str(f, `${p}Country`), region: str(f, `${p}Region`), label: str(f, `${p}Label`) };
  let lat = parseFloat(str(f, `${p}Lat`)), lng = parseFloat(str(f, `${p}Lng`));
  if (isNaN(lat) || isNaN(lng)) {
    const q = [base.label, base.region, base.country].filter(Boolean).join(', ');
    const g = await geocode(q);
    if (!g) back('/admin/' + (str(f, 'orig') || 'new'), `Could not find coordinates for "${q}". Enter latitude and longitude manually.`);
    lat = g!.lat; lng = g!.lng;
  }
  return { ...base, lat, lng };
}

export async function saveShipment(f: FormData) {
  await requireAdmin();
  const orig = str(f, 'orig'), old = orig ? await getShipment(orig) : undefined;
  if (orig && !old) back('/admin', 'Shipment not found.');
  const s: Shipment = {
    code: old?.code ?? newCode(),
    mode: (str(f, 'mode') as Shipment['mode']) || 'AIR', date: str(f, 'date'), status: str(f, 'status'),
    origin: await place(f, 'origin'), dest: await place(f, 'dest'),
    to: { name: str(f, 'toName'), address: str(f, 'toAddress'), city: str(f, 'toCity'), country: str(f, 'toCountry'), phone: str(f, 'toPhone') },
    from: { name: str(f, 'fromName'), address: str(f, 'fromAddress') },
    pieces: Math.max(1, parseInt(str(f, 'pieces')) || 1), weight: str(f, 'weight'), pkg: str(f, 'pkg'), reference: str(f, 'reference'), contents: str(f, 'contents'),
    eta: str(f, 'eta'), amount: str(f, 'amount'), payment: (str(f, 'payment') as Shipment['payment']) || 'Unpaid', notes: str(f, 'notes'),
    checkpoints: old?.checkpoints ?? [],
  };
  await putShipment(s);
  revalidatePath('/admin');
  redirect(`/admin/${s.code}?saved=1`);
}

export async function deleteShipment(f: FormData) {
  await requireAdmin();
  await removeShipment(str(f, 'code'));
  revalidatePath('/admin');
  redirect('/admin');
}

export async function addCheckpoint(f: FormData) {
  await requireAdmin();
  const code = str(f, 'code'), s = await getShipment(code);
  if (!s) return back('/admin', 'Shipment not found.');
  const location = str(f, 'location');
  let lat = parseFloat(str(f, 'lat')), lng = parseFloat(str(f, 'lng')), warn = '';
  if (isNaN(lat) || isNaN(lng)) {
    const g = await geocode(location);
    if (g) ({ lat, lng } = g); else warn = `&err=${encodeURIComponent(`Saved, but "${location}" was not found on the map. Edit it or add coordinates so the parcel can be placed.`)}`;
  }
  const cp: Checkpoint = { at: str(f, 'at') || new Date().toISOString().slice(0, 16), location, status: str(f, 'status'), note: str(f, 'note'), ...(!isNaN(lat) && !isNaN(lng) && { lat, lng }) };
  s.checkpoints = [...(s.checkpoints ?? []), cp].sort((a, b) => a.at.localeCompare(b.at));
  s.status = s.checkpoints[s.checkpoints.length - 1].status; // status follows the latest checkpoint
  await putShipment(s);
  redirect(`/admin/${code}?saved=1${warn}`);
}

export async function deleteCheckpoint(f: FormData) {
  await requireAdmin();
  const code = str(f, 'code'), s = await getShipment(code);
  if (!s) return back('/admin', 'Shipment not found.');
  s.checkpoints = (s.checkpoints ?? []).filter((_, i) => i !== +str(f, 'i'));
  if (s.checkpoints.length) s.status = s.checkpoints[s.checkpoints.length - 1].status;
  await putShipment(s);
  redirect(`/admin/${code}?saved=1`);
}

export async function updateAccount(f: FormData) {
  const a = await requireAdmin();
  const cur = String(f.get('current') ?? ''), email = str(f, 'email'), pw = String(f.get('password') ?? '');
  if (!(await verifyPassword(cur, a.password_hash))) back('/admin/settings', 'Current password is wrong.');
  if (!/^\S+@\S+\.\S+$/.test(email)) back('/admin/settings', 'Enter a valid email.');
  if (pw && pw.length < 10) back('/admin/settings', 'New password must be at least 10 characters.');
  const next = await setAdmin(email, pw ? await hashPassword(pw) : a.password_hash);
  await startSession(next); // old sessions are now invalid; keep this one signed in
  redirect('/admin/settings?saved=1');
}
