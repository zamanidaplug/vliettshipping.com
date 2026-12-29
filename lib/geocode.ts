// Map lookups on OpenStreetMap Nominatim (allows ~1 request/second, so retries are spaced out).
const UA = { 'User-Agent': 'shipping-admin/1.0' };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const nom = (path: string) => fetch(`https://nominatim.openstreetmap.org/${path}`, { headers: UA }).then((x) => x.json()).catch(() => undefined);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const names = (a: any = {}) => ({ country: String(a.country ?? ''), city: String(a.city ?? a.town ?? a.village ?? a.municipality ?? a.suburb ?? a.county ?? a.state ?? '') });

export type Found = { lat: number; lng: number; country: string; city: string; approx?: boolean };

/** Finds a free-text address. If the full address is unknown, drops its most specific parts one at a time (marked approx). */
export async function geocode(q: string): Promise<Found | undefined> {
  const parts = q.split(',').map((s) => s.trim()).filter(Boolean);
  for (let i = 0; i < Math.min(parts.length, 4); i++) {
    if (i) await sleep(1100);
    const r = await nom(`search?format=jsonv2&accept-language=en&limit=1&addressdetails=1&q=${encodeURIComponent(parts.slice(i).join(', '))}`);
    if (r?.[0]) return { lat: +r[0].lat, lng: +r[0].lon, ...names(r[0].address), approx: i > 0 };
  }
}

export async function reverse(lat: number, lng: number) {
  const r = await nom(`reverse?format=jsonv2&accept-language=en&zoom=10&addressdetails=1&lat=${lat}&lon=${lng}`);
  return r && !r.error ? { ...names(r.address), name: String(r.display_name ?? '') } : undefined;
}

/** Reads a pin from "lat, lng" text or a Google Maps link (long, or maps.app.goo.gl short links). */
export async function parsePin(input: string): Promise<{ lat: number; lng: number } | undefined> {
  let s = input.trim();
  if (!s) return;
  if (/^https?:\/\//i.test(s)) {
    try {
      const h = new URL(s).hostname;
      if (/^(maps\.app\.goo\.gl|goo\.gl)$/.test(h)) s = await fetch(s, { redirect: 'follow', headers: UA }).then((r) => r.url).catch(() => s);
      else if (!/(^|\.)google\.[a-z.]+$/.test(h)) return; // only Google Maps links
    } catch { return; }
    try { s = decodeURIComponent(s); } catch { /* keep as is */ }
  }
  const m = s.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || s.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || s.match(/[?&](?:q|ll|query|destination|center)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/i)
    || s.match(/^\s*(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)\s*$/);
  const lat = m ? +m[1] : NaN, lng = m ? +m[2] : NaN;
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : undefined;
}

/** A pin (if given) wins; otherwise the typed address is looked up. */
export async function locate(label: string, pin = '') {
  if (pin.trim()) {
    const p = await parsePin(pin);
    if (!p) return { ok: false as const, error: 'Could not read that pin. Paste coordinates (e.g. 6.5244, 3.3792) or a Google Maps link.' };
    const r = await reverse(p.lat, p.lng);
    return { ok: true as const, ...p, country: r?.country ?? '', city: r?.city ?? '', label: label.trim() || r?.name || `${p.lat}, ${p.lng}`, approx: false };
  }
  const g = await geocode(label);
  return g ? { ok: true as const, ...g, label: label.trim(), approx: !!g.approx } : { ok: false as const, error: 'Not found on the map. Add the city or country, or paste a pin from Google Maps.' };
}
