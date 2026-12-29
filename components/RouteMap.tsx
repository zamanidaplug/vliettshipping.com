import { arc, mapView, type XY } from '@/lib/geo';
import { progress, type Shipment } from '@/lib/shipments';

const W = 640, H = 280;

// Real coastlines. The parcel follows origin -> each checkpoint -> destination and rests at the latest checkpoint.
// With no located checkpoints it falls back to a position along a single arc based on the status.
export default function RouteMap({ s }: { s: Shipment }) {
  const cps = (s.checkpoints ?? []).filter((c) => c.lat != null && c.lng != null);
  const pts = [s.origin, ...cps.map((c) => ({ lat: c.lat!, lng: c.lng! })), s.dest];
  const m = mapView(pts, W, H), xy = pts.map(m.P), done = s.status === 'Delivered';
  const segs = xy.slice(0, -1).map((p, i) => arc(p, xy[i + 1], 0.18));
  const k = cps.length ? (done ? segs.length : cps.length) : 0; // segments already travelled
  const travelled = segs.slice(0, k).map((g) => g.d).join(''), ahead = segs.slice(k).map((g) => g.d).join('');
  const p = progress(s.status), single = !cps.length && segs.length === 1;
  const marker = k > 0 ? xy[k] : undefined;

  const lbl = (pt: XY, t: string) => {
    const w = t.length * 6 + 12, x = Math.min(Math.max(pt.x - w / 2, 4), W - w - 4), y = pt.y < H / 2 ? pt.y - 30 : pt.y + 12;
    return <g><rect x={x} y={y} width={w} height={18} rx={4} fill="#fff" opacity={0.9} /><text x={x + w / 2} y={y + 12.5} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0e1a36">{t}</text></g>;
  };
  const motion = (path: string, kp?: number) => <animateMotion path={path} dur="2.4s" begin="0s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.22 1 0.36 1" keyPoints={`0;${kp ?? 1}`} />;
  const pulse = (path: string, kp?: number) => (
    <>
      <circle r={9} fill="#f4a900" opacity={0.35}><animate attributeName="r" values="9;17;9" dur="2s" repeatCount="indefinite" begin="2.4s" />{motion(path, kp)}</circle>
      <circle r={7} fill="#f4a900" stroke="#091223" strokeWidth={2.5}>{motion(path, kp)}</circle>
    </>
  );
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl" role="img" aria-label={`Route from ${s.origin.label} to ${s.dest.label}, status ${s.status}`}>
      <rect width={W} height={H} fill="#dbeaf6" />
      <path d={m.land} fill="#f5f5f0" stroke="#b8c2cc" strokeWidth={0.6} />
      <path d={ahead || segs.map((g) => g.d).join('')} fill="none" stroke="#f4a900" strokeOpacity={0.5} strokeWidth={3} strokeDasharray="2 7" strokeLinecap="round" />
      {k > 0 && <path d={travelled} fill="none" stroke="#f4a900" strokeWidth={3.5} strokeLinecap="round" />}
      {single && p > 0 && <path d={segs[0].d} pathLength={1} fill="none" stroke="#f4a900" strokeWidth={3.5} strokeLinecap="round" strokeDasharray={`${p} 1`} />}
      {cps.map((c, i) => <circle key={i} cx={xy[i + 1].x} cy={xy[i + 1].y} r={3.5} fill="#fff" stroke="#091223" strokeWidth={1.5}><title>{`${c.status} · ${c.location}`}</title></circle>)}
      <circle cx={xy[0].x} cy={xy[0].y} r={6} fill="#091223" stroke="#fff" strokeWidth={2} />
      <circle cx={xy[xy.length - 1].x} cy={xy[xy.length - 1].y} r={6} fill={done ? '#16a34a' : '#fff'} stroke="#091223" strokeWidth={2} />
      {lbl(xy[0], s.origin.label)}{lbl(xy[xy.length - 1], s.dest.label)}
      {marker && !done && pulse(travelled)}
      {single && p > 0 && p < 1 && pulse(segs[0].d, p)}
    </svg>
  );
}
