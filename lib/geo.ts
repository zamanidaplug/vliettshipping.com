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
    let pts = p[0]; // outer ring only (lakes ignored)
    let xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    // rings that straddle the antimeridian (Chukotka) would draw a line across the world: unwrap them to 0..360
    if (Math.max(...xs) - Math.min(...xs) > 180 && Math.min(...ys) > -60) { pts = pts.map(([x, y]) => [x < -100 ? x + 360 : x, y]); xs = pts.map((q) => q[0]); }
    return { pts, b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] as Ring['b'] };
  });
  return rings;
}

// drops points closer than half a pixel to the previous one (invisible, and keeps huge coastlines small enough for the PDF writer)
const thin = (q: XY[]) => { const out: XY[] = []; for (const p of q) { const l = out[out.length - 1]; if (!l || Math.abs(p.x - l.x) + Math.abs(p.y - l.y) >= 0.5) out.push(p); } return out; };

/** Fits all points into a w x h box (local equirectangular projection); returns a projector and the land path in box pixels, y down. */
export function mapView(pts: LL[], w: number, h: number) {
  const lats = pts.map((p) => p.lat), lngs = pts.map((p) => p.lng);
  const lat0 = (Math.min(...lats) + Math.max(...lats)) / 2, lng0 = (Math.min(...lngs) + Math.max(...lngs)) / 2, cos = Math.cos((lat0 * Math.PI) / 180);
  const wDeg = Math.max((Math.max(...lngs) - Math.min(...lngs)) * cos * 1.7, 2), hDeg = Math.max((Math.max(...lats) - Math.min(...lats)) * 2.2, 1);
  const k = Math.min((w - 40) / wDeg, (h - 30) / hDeg);
  const P = (p: LL) => ({ x: w / 2 + (p.lng - lng0) * cos * k, y: h / 2 - (p.lat - lat0) * k });
  const dLng = w / (k * cos) / 2, dLat = h / k / 2;
  const v = [lng0 - dLng, lat0 - dLat, lng0 + dLng, lat0 + dLat];
  const land = [0, -360, 360].flatMap((off) => getRings()
    .filter((r) => r.b[0] + off < v[2] && r.b[2] + off > v[0] && r.b[1] < v[3] && r.b[3] > v[1])
    .map((r) => 'M' + thin(r.pts.map(([lng, lat]) => P({ lat, lng: lng + off }))).map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join('L') + 'Z'))
    .join('');
  return { P, land };
}

export type XY = { x: number; y: number };
/** Gently curved quadratic arc between two screen points. */
export function arc(p1: XY, p2: XY, curve = 0.25) {
  const dx = p2.x - p1.x, dy = p2.y - p1.y, d = Math.hypot(dx, dy);
  const c = { x: (p1.x + p2.x) / 2 + (d ? (dy / d) * d * curve : 0), y: (p1.y + p2.y) / 2 - (d ? (dx / d) * d * curve : 0) };
  return {
    d: `M${p1.x.toFixed(1)} ${p1.y.toFixed(1)}Q${c.x.toFixed(1)} ${c.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`,
    len: d,
    at: (t: number): XY => ({ x: (1 - t) ** 2 * p1.x + 2 * (1 - t) * t * c.x + t * t * p2.x, y: (1 - t) ** 2 * p1.y + 2 * (1 - t) * t * c.y + t * t * p2.y }),
  };
}
