'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, MapPin, Star } from 'lucide-react';
import OfficeMap from './OfficeMap';
import type { Location } from '@/lib/site';

type P = { locations: Location[]; phone: string; phoneHref: string; email: string };

// Map + details for the selected office. With several offices, buttons under the map switch between them (main branch first).
export default function FindUs({ locations, phone, phoneHref, email, layout }: P & { layout: 'side' | 'stack' }) {
  const [i, setI] = useState(0);
  const l = locations[i] ?? locations[0];
  const many = locations.length > 1;
  const picker = many && (
    <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Choose an office">
      {locations.map((o, n) => (
        <button key={o.id} type="button" aria-pressed={n === i} onClick={() => setI(n)}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${n === i ? 'border-brand bg-brand text-white' : 'border-slate-200 text-slate-600 hover:border-brand hover:text-brand'}`}>
          {o.main && <Star size={11} />}{o.name}
        </button>
      ))}
    </div>
  );
  const map = <OfficeMap key={l.id} lat={l.lat} lng={l.lng} address={l.address} className={layout === 'side' ? 'h-72 md:h-full md:min-h-80' : 'h-80'} />;
  const title = l.main ? `${l.name}${many ? ' (main branch)' : ''}` : l.name;

  if (layout === 'stack') return (
    <div className="card overflow-hidden">
      {map}
      <div className="p-6"><h3 className="font-bold">{title}</h3><p className="mt-1 text-sm text-slate-500">{l.address}</p>
        <p className="mt-3 flex items-center gap-2 text-sm text-slate-500"><Clock size={14} />Mon–Fri 08:00–18:00</p>{picker}</div>
    </div>
  );
  return (
    <div className="card grid overflow-hidden md:grid-cols-[1.4fr_1fr]">
      {map}
      <div className="p-8">
        <p className="eyebrow">Find Us</p>
        <h2 className="mt-2 text-2xl font-extrabold">{many ? 'Visit Our Offices' : 'Visit Our Office'}</h2>
        {many && <p className="mt-3 text-sm font-semibold">{title}</p>}
        <p className={`${many ? 'mt-1' : 'mt-3'} flex gap-2 text-sm text-slate-600`}><MapPin size={16} className="mt-0.5 shrink-0 text-brand" />{l.address}</p>
        <p className="mt-2 text-sm"><a href={phoneHref} className="font-semibold hover:text-brand">{phone}</a></p>
        <p className="mt-1 text-sm"><a href={`mailto:${email}`} className="font-semibold hover:text-brand">{email}</a></p>
        <p className="mt-3 text-sm text-slate-500">Mon–Fri 08:00–18:00</p>
        {picker}
        <Link href="/contact" className="btn btn-ghost mt-5">Contact Us <ArrowRight size={14} /></Link>
      </div>
    </div>
  );
}
