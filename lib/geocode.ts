// Looks a place name up on OpenStreetMap Nominatim; undefined if not found. (Nominatim allows ~1 request/second.)
export async function geocode(q: string) {
  const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`, { headers: { 'User-Agent': 'shipping-admin/1.0' } }).then((x) => x.json()).catch(() => []);
  return r[0] ? { lat: +r[0].lat, lng: +r[0].lon } : undefined;
}
