import { feature } from 'topojson-client';
import land50 from 'world-atlas/land-50m.json';

export type LL = { lat: number; lng: number };
type Ring = { pts: [number, number][]; b: [number, number, number, number] };

let rings: Ring[] | undefined;
function getRings(): Ring[] {
  if (rings) return rings;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const f: any = feature(land50 as any, (land50 as any).objects.land);
  const geoms = f.type === 'FeatureCollection' ? f.features.map((x: any) => x.geometry) : [f.geometry];
  const polys: [number, number][][][] = geoms.flatMap((g: any) => (g.type === 'MultiPolygon' ? g.coordinates : [g.coordinates]));
  rings = polys.map((p) => {
    const pts = p[0]; // outer ring only (lakes ignored)
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    return { pts, b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] as Ring['b'] };
  });
  return rings;
}

/** Fits two places into a w x h box (local equirectangular projection) and returns land + route geometry in box pixels, y down. */
export function mapView(a: LL, b: LL, w: number, h: number) {
  const lat0 = (a.lat + b.lat) / 2, lng0 = (a.lng + b.lng) / 2, cos = Math.cos((lat0 * Math.PI) / 180);
  const wDeg = Math.max(Math.abs(a.lng - b.lng) * cos * 1.7, 2), hDeg = Math.max(Math.abs(a.lat - b.lat) * 2.2, 1);
  const k = Math.min((w - 40) / wDeg, (h - 30) / hDeg);
  const P = (p: LL) => ({ x: w / 2 + (p.lng - lng0) * cos * k, y: h / 2 - (p.lat - lat0) * k });
  const dLng = w / (k * cos) / 2, dLat = h / k / 2;
  const v = [lng0 - dLng, lat0 - dLat, lng0 + dLng, lat0 + dLat];
  const land = getRings()
    .filter((r) => r.b[0] < v[2] && r.b[2] > v[0] && r.b[1] < v[3] && r.b[3] > v[1])
    .map((r) => 'M' + r.pts.map(([lng, lat]) => { const q = P({ lat, lng }); return `${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join('L') + 'Z')
    .join('');
  const p1 = P(a), p2 = P(b), dx = p2.x - p1.x, dy = p2.y - p1.y, d = Math.hypot(dx, dy);
  const c = { x: (p1.x + p2.x) / 2 + (d ? (dy / d) * d * 0.25 : 0), y: (p1.y + p2.y) / 2 - (d ? (dx / d) * d * 0.25 : 0) };
  const at = (t: number) => ({ x: (1 - t) ** 2 * p1.x + 2 * (1 - t) * t * c.x + t * t * p2.x, y: (1 - t) ** 2 * p1.y + 2 * (1 - t) * t * c.y + t * t * p2.y });
  return { P, land, p1, p2, c, at, route: `M${p1.x} ${p1.y}Q${c.x} ${c.y} ${p2.x} ${p2.y}`, dist: d };
}
