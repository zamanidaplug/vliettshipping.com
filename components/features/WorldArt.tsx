import { arc, mapView } from '@/lib/geo';

const home = { name: 'Rotterdam', lat: 51.92, lng: 4.48 };
const hubs = [['New York', 40.71, -74.0], ['Los Angeles', 34.05, -118.24], ['São Paulo', -23.55, -46.63], ['Lagos', 6.52, 3.38], ['Johannesburg', -26.2, 28.05], ['Dubai', 25.2, 55.27], ['Singapore', 1.35, 103.82], ['Shanghai', 31.23, 121.47], ['Sydney', -33.87, 151.21]] as const;

const W = 900, H = 460;
// Real coastlines with routes fanning out from Rotterdam. Illustrative: hubs are examples, not a route list.
export default function WorldArt({ light = false }: { light?: boolean }) {
  const pts = [home, ...hubs.map(([, lat, lng]) => ({ lat, lng }))];
  const m = mapView(pts, W, H), p0 = m.P(home);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full rounded-2xl" role="img" aria-label="World map with shipping routes from Rotterdam to cities on every continent">
      <rect width={W} height={H} fill={light ? '#dbeaf6' : '#0e1a36'} />
      <path d={m.land} fill={light ? '#f5f5f0' : '#1b2a4d'} stroke={light ? '#b8c2cc' : '#2a3b66'} strokeWidth={0.6} />
      {hubs.map(([n, lat, lng]) => {
        const p = m.P({ lat, lng }), a = arc(p0, p, 0.2);
        return (
          <g key={n}>
            <path d={a.d} fill="none" stroke="#f4a900" strokeWidth={1.8} strokeOpacity={0.85} strokeDasharray="6 6" className="motion-safe-anim" style={{ animation: 'dash-flow 1.2s linear infinite' }} />
            <circle cx={p.x} cy={p.y} r={5} fill="#f4a900" stroke={light ? '#091223' : '#fff'} strokeWidth={1.5} />
            <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="13" fontWeight="700" fill={light ? '#0e1a36' : '#fff'} stroke={light ? '#fff' : '#0e1a36'} strokeWidth={3} paintOrder="stroke">{n}</text>
          </g>
        );
      })}
      <circle cx={p0.x} cy={p0.y} r={9} fill="#fff" stroke="#f4a900" strokeWidth={4} />
      <text x={p0.x} y={p0.y - 16} textAnchor="middle" fontSize="15" fontWeight="800" fill={light ? '#0e1a36' : '#fff'} stroke={light ? '#fff' : '#0e1a36'} strokeWidth={3.5} paintOrder="stroke">{home.name}</text>
    </svg>
  );
}
