'use client';
import { useRef, useState } from 'react';
import { Maximize2, Minus, Plus } from 'lucide-react';

// Zoom (+ / - / fit) and drag-to-pan around the map. Page scroll still works while the map is not zoomed.
export default function MapFrame({ children }: { children: React.ReactNode }) {
  const [z, setZ] = useState(1), [p, setP] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null), box = useRef<HTMLDivElement>(null);
  const zoom = (n: number) => { const v = Math.min(4, Math.max(1, n)); setZ(v); if (v === 1) setP({ x: 0, y: 0 }); };
  const btn = 'grid h-10 w-10 place-items-center bg-white text-navy first:rounded-t-lg last:rounded-b-lg active:bg-slate-100';
  return (
    <div ref={box} className="relative overflow-hidden bg-[#dbeaf6]" style={{ touchAction: z > 1 ? 'none' : 'pan-y' }}
      onPointerDown={(e) => { if (z > 1) { drag.current = { x: e.clientX - p.x, y: e.clientY - p.y }; e.currentTarget.setPointerCapture(e.pointerId); } }}
      onPointerMove={(e) => { if (drag.current && box.current) { const mx = ((z - 1) * box.current.clientWidth) / 2, my = ((z - 1) * box.current.clientHeight) / 2; setP({ x: Math.min(mx, Math.max(-mx, e.clientX - drag.current.x)), y: Math.min(my, Math.max(-my, e.clientY - drag.current.y)) }); } }}
      onPointerUp={() => { drag.current = null; }}>
      <div style={{ transform: `translate(${p.x}px, ${p.y}px) scale(${z})`, transition: drag.current ? 'none' : 'transform .25s cubic-bezier(.22,1,.36,1)' }} className={z > 1 ? 'cursor-grab' : ''}>{children}</div>
      <div className="absolute right-3 top-3 flex flex-col overflow-hidden rounded-lg shadow-lg" onPointerDown={(e) => e.stopPropagation()}>
        <button type="button" aria-label="Zoom in" className={btn} onClick={() => zoom(z * 1.6)}><Plus size={18} /></button>
        <button type="button" aria-label="Zoom out" className={`${btn} border-t border-slate-100`} onClick={() => zoom(z / 1.6)}><Minus size={18} /></button>
        <button type="button" aria-label="Fit route" className={`${btn} border-t border-slate-100`} onClick={() => zoom(1)}><Maximize2 size={16} /></button>
      </div>
    </div>
  );
}
