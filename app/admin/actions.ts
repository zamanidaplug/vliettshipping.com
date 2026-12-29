'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { checkLogin, endSession, hashPassword, requireAdmin, setAdmin, startSession, verifyPassword } from '@/lib/auth';
import { geocode, locate } from '@/lib/geocode';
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

// The map pin comes from the form (found as the admin typed); if it is missing, look the address up now.
async function place(f: FormData, p: 'origin' | 'dest'): Promise<Place> {
  const label = str(f, p);
  let lat = parseFloat(str(f, `${p}Lat`)), lng = parseFloat(str(f, `${p}Lng`)), country = str(f, `${p}Country`), city = str(f, `${p}City`);
  if (isNaN(lat) || isNaN(lng)) {
    const g = await geocode(label);
    if (!g) back('/admin/' + (str(f, 'orig') || 'new'), `Could not find "${label}" on the map. Add the city or country, or paste a pin from Google Maps.`);
    ({ lat, lng, country, city } = g!);
  }
  return { label, lat, lng, country, city };
}

/** Called by the form's map field: finds a typed address, or reads a pasted Google Maps pin. */
export async function locatePlace(label: string, pin: string) {
  await requireAdmin();
  return locate(label.slice(0, 300), pin.slice(0, 500));
}

export async function saveShipment(f: FormData) {
  await requireAdmin();
  const orig = str(f, 'orig'), old = orig ? await getShipment(orig) : undefined;
  if (orig && !old) back('/admin', 'Shipment not found.');
  const qty = parseInt(str(f, 'qty'));
  const s: Shipment = {
    code: old?.code ?? newCode(),
    mode: (str(f, 'mode') as Shipment['mode']) || 'AIR', date: old?.date ?? new Date().toISOString().slice(0, 10), status: str(f, 'status') || 'Booked',
    origin: await place(f, 'origin'), dest: await place(f, 'dest'),
    from: { name: str(f, 'fromName'), email: str(f, 'fromEmail'), phone: str(f, 'fromPhone') },
    to: { name: str(f, 'toName'), phone: str(f, 'toPhone'), email: str(f, 'toEmail') },
    qty: qty > 0 ? qty : undefined, weight: str(f, 'weight'), pkg: str(f, 'pkg'), contents: str(f, 'contents'),
    amount: str(f, 'amount'), payment: (str(f, 'payment') as Shipment['payment']) || 'Unpaid', notes: str(f, 'notes'),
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
