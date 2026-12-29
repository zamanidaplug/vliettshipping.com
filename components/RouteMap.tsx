import { mapView } from '@/lib/geo';
import { progress, type Shipment } from '@/lib/shipments';

const W = 640, H = 280;

// Route map: real coastlines, full route dashed, travelled part solid, parcel marker travels along the route to its current position.
export default function RouteMap({ s }: { s: Shipment }) {
  const m = mapView(s.origin, s.dest, W, H), p = progress(s.status);
  const lbl = (pt: { x: number; y: number }, t: string) => {
    const w = t.length * 6 + 12, x = Math.min(Math.max(pt.x - w / 2, 4), W - w - 4), y = pt.y < H / 2 ? pt.y - 30 : pt.y + 12;
    return <g><rect x={x} y={y} width={w} height={18} rx={4} fill="#fff" opacity={0.9} /><text x={x + w / 2} y={y + 12.5} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0e1a36">{t}</text></g>;
  };
  const motion = <animateMotion path={m.route} dur="2.4s" begin="0s" fill="freeze" keyPoints={`0;${p}`} keyTimes="0;1" calcMode="spline" keySplines="0.22 1 0.36 1" />;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl" role="img" aria-label={`Route from ${s.origin.label} to ${s.dest.label}, status ${s.status}`}>
      <rect width={W} height={H} fill="#dbeaf6" />
      <path d={m.land} fill="#f5f5f0" stroke="#b8c2cc" strokeWidth={0.6} />
      <path d={m.route} fill="none" stroke="#f4a900" strokeOpacity={0.45} strokeWidth={3} strokeDasharray="2 7" strokeLinecap="round" />
      {p > 0 && <path d={m.route} pathLength={1} fill="none" stroke="#f4a900" strokeWidth={3.5} strokeLinecap="round" strokeDasharray={`${p} 1`} />}
      <circle cx={m.p1.x} cy={m.p1.y} r={6} fill="#091223" stroke="#fff" strokeWidth={2} />
      <circle cx={m.p2.x} cy={m.p2.y} r={6} fill={p >= 1 ? '#16a34a' : '#fff'} stroke="#091223" strokeWidth={2} />
      {lbl(m.p1, s.origin.label)}{lbl(m.p2, s.dest.label)}
      {p > 0 && p < 1 && (
        <>
          <circle r={9} fill="#f4a900" opacity={0.35}><animate attributeName="r" values="9;17;9" dur="2s" repeatCount="indefinite" begin="2.4s" />{motion}</circle>
          <circle r={7} fill="#f4a900" stroke="#091223" strokeWidth={2.5}>{motion}</circle>
        </>
      )}
    </svg>
  );
}
