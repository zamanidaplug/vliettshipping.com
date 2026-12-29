import { Plane, Ship, Truck } from 'lucide-react';

const lanes = [[Plane, 'Air', '5s', 'text-brand'], [Truck, 'Road', '8s', 'text-white'], [Ship, 'Sea', '14s', 'text-sky-300']] as const;

// Three lanes with vehicles moving at their own pace.
export default function FastArt() {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6" role="img" aria-label="Air, road and sea lanes with a plane, a truck and a ship moving along them">
      <div className="space-y-5">
        {lanes.map(([I, l, dur, c]) => (
          <div key={l}>
            <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-widest text-white/60"><span>{l}</span><span className="text-white/40">→</span></div>
            <div className="relative h-14 overflow-hidden rounded-xl bg-navy-2">
              <div className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-white/15" />
              <div className={`motion-safe-anim absolute top-1/2 -mt-5 ${c}`} style={{ animation: `drift ${dur} linear infinite` }}><I size={40} strokeWidth={1.6} /></div>
              <div className="absolute inset-y-0 left-0 w-10 bg-linear-to-r from-navy-2" /><div className="absolute inset-y-0 right-0 w-10 bg-linear-to-l from-navy-2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
