import { arc, mapView, type XY } from '@/lib/geo';
import { progress, short, type Shipment } from '@/lib/shipments';

// Real coastlines. The parcel follows origin -> each checkpoint -> destination and rests at the latest checkpoint.
// With no located checkpoints it falls back to a position along a single arc based on the status.
export default function RouteMap({ s, w: W = 640, h: H = 280, u = 1 }: { s: Shipment; w?: number; h?: number; u?: number }) {
  const cps = (s.checkpoints ?? []).filter((c) => c.lat != null && c.lng != null);
  const pts = [s.origin, ...cps.map((c) => ({ lat: c.lat!, lng: c.lng! })), s.dest];
  const m = mapView(pts, W, H), xy = pts.map(m.P), done = s.status === 'Delivered';
  const segs = xy.slice(0, -1).map((p, i) => arc(p, xy[i + 1], 0.18));
  const k = cps.length ? (done ? segs.length : cps.length) : 0; // segments already travelled
  const travelled = segs.slice(0, k).map((g) => g.d).join(''), ahead = segs.slice(k).map((g) => g.d).join('');
  const p = progress(s.status), single = !cps.length && segs.length === 1;
  const marker = k > 0 ? xy[k] : undefined;

  const fs = 12.5 * u, lbl = (pt: XY, t: string) => {
    const w = t.length * fs * 0.6 + 16, hh = fs + 9, x = Math.min(Math.max(pt.x - w / 2, 4), W - w - 4), y = pt.y < H / 2 ? pt.y - hh - 14 * u : pt.y + 14 * u;
    return <g><rect x={x} y={y} width={w} height={hh} rx={5} fill="#fff" opacity={0.92} /><text x={x + w / 2} y={y + hh / 2 + fs * 0.35} textAnchor="middle" fontSize={fs} fontWeight="700" fill="#0e1a36">{t}</text></g>;
  };
  const motion = (path: string, kp?: number) => <animateMotion path={path} dur="2.4s" begin="0s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.22 1 0.36 1" keyPoints={`0;${kp ?? 1}`} />;
  const pulse = (path: string, kp?: number) => (
    <>
      <circle r={9 * u} fill="#f4a900" opacity={0.35}><animate attributeName="r" values={`${9 * u};${17 * u};${9 * u}`} dur="2s" repeatCount="indefinite" begin="2.4s" />{motion(path, kp)}</circle>
      <circle r={7 * u} fill="#f4a900" stroke="#091223" strokeWidth={2.5 * u}>{motion(path, kp)}</circle>
    </>
  );
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`Route from ${short(s.origin)} to ${short(s.dest)}, status ${s.status}`}>
      <rect width={W} height={H} fill="#dbeaf6" />
      <path d={m.land} fill="#f5f5f0" stroke="#b8c2cc" strokeWidth={0.6} />
      <path d={ahead || segs.map((g) => g.d).join('')} fill="none" stroke="#f4a900" strokeOpacity={0.5} strokeWidth={3 * u} strokeDasharray={`${2 * u} ${7 * u}`} strokeLinecap="round" />
      {k > 0 && <path d={travelled} fill="none" stroke="#f4a900" strokeWidth={3.5 * u} strokeLinecap="round" />}
      {single && p > 0 && <path d={segs[0].d} pathLength={1} fill="none" stroke="#f4a900" strokeWidth={3.5 * u} strokeLinecap="round" strokeDasharray={`${p} 1`} />}
      {cps.map((c, i) => <circle key={i} cx={xy[i + 1].x} cy={xy[i + 1].y} r={3.5 * u} fill="#fff" stroke="#091223" strokeWidth={1.5 * u}><title>{`${c.status} · ${c.location}`}</title></circle>)}
      <circle cx={xy[0].x} cy={xy[0].y} r={6 * u} fill="#091223" stroke="#fff" strokeWidth={2 * u} />
      <circle cx={xy[xy.length - 1].x} cy={xy[xy.length - 1].y} r={6 * u} fill={done ? '#16a34a' : '#fff'} stroke="#091223" strokeWidth={2 * u} />
      {lbl(xy[0], short(s.origin))}{lbl(xy[xy.length - 1], short(s.dest))}
      {marker && !done && pulse(travelled)}
      {single && p > 0 && p < 1 && pulse(segs[0].d, p)}
      {!cps.length && p === 0 && <circle cx={xy[0].x} cy={xy[0].y} r={9 * u} fill="#f4a900" stroke="#091223" strokeWidth={2.5 * u} />}
    </svg>
  );
}
