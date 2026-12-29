'use client';
import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export type Photo = { src: string; alt: string; caption: string };

export default function Gallery({ photos }: { photos: Photo[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const go = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length)), [photos.length]);
  useEffect(() => {
    if (open === null) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    addEventListener('keydown', key); document.body.style.overflow = 'hidden';
    return () => { removeEventListener('keydown', key); document.body.style.overflow = ''; };
  }, [open, go]);
  const p = open === null ? null : photos[open];
  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((ph, i) => (
          <li key={ph.src}>
            <button type="button" onClick={() => setOpen(i)} className="group relative block w-full overflow-hidden rounded-2xl bg-slate-200 text-left shadow-card" aria-label={`Open photo: ${ph.caption}`}>
              <Image src={ph.src} alt={ph.alt} width={640} height={480} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="aspect-4/3 w-full object-cover transition duration-500 group-hover:scale-105" />
              <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-navy/85 to-transparent p-4 pt-10 text-sm font-semibold text-white">{ph.caption}</span>
            </button>
          </li>
        ))}
      </ul>
      {p && (
        <div role="dialog" aria-modal="true" aria-label={p.caption} className="fixed inset-0 z-[60] flex flex-col bg-navy/95 p-4" onClick={() => setOpen(null)}>
          <button type="button" aria-label="Close" onClick={() => setOpen(null)} className="ml-auto grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white"><X /></button>
          <div className="relative flex min-h-0 flex-1 items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <button type="button" aria-label="Previous photo" onClick={() => go(-1)} className="absolute left-0 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white"><ChevronLeft /></button>
            <Image src={p.src} alt={p.alt} width={1600} height={1200} className="max-h-full w-auto max-w-full rounded-xl object-contain" />
            <button type="button" aria-label="Next photo" onClick={() => go(1)} className="absolute right-0 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white"><ChevronRight /></button>
          </div>
          <p className="py-3 text-center text-sm text-white/80">{p.caption} · {(open ?? 0) + 1} / {photos.length}</p>
        </div>
      )}
    </>
  );
}
