'use client';
import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { locatePlace } from '@/app/admin/actions';

const input = 'h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-navy outline-none focus:ring-2 focus:ring-brand';
type Geo = { lat: number; lng: number; country: string; city: string };

// A free-text location that is pinned on the map: found automatically as you type it, or set exactly by pasting a Google Maps pin.
export default function PlaceField({ name, title, placeholder, value }: { name: string; title: string; placeholder: string; value?: { label: string; lat: number; lng: number; country?: string; city?: string } }) {
  const [label, setLabel] = useState(value?.label ?? '');
  const [pin, setPin] = useState('');
  const [geo, setGeo] = useState<Geo | undefined>(value && { lat: value.lat, lng: value.lng, country: value.country ?? '', city: value.city ?? '' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function find(l = label, p = pin) {
    if (l.trim().length < 3 && !p.trim()) return;
    setBusy(true); setMsg('');
    try {
      const r = await locatePlace(l, p);
      if (!r.ok) { setGeo(undefined); setMsg(r.error); return; }
      setGeo(r);
      if (!l.trim()) setLabel(r.label);
      if (r.approx) setMsg('Exact spot not found, so the nearest match is pinned. Paste a Google Maps pin to be exact.');
    } catch { setMsg('Could not reach the map service. Try again.'); }
    finally { setBusy(false); }
  }

  const d = 0.01;
  return (
    <div className="space-y-2 sm:col-span-2">
      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">{title}
        <input name={name} value={label} required placeholder={placeholder} maxLength={300} autoComplete="off" className={`${input} mt-1 font-normal normal-case tracking-normal`}
          onChange={(e) => { setLabel(e.target.value); if (!pin.trim()) setGeo(undefined); }} onBlur={() => !geo && find()} />
      </label>
      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Exact pin from Google Maps (optional)
        <input value={pin} placeholder="Paste a Google Maps link, or coordinates like 6.5244, 3.3792" className={`${input} mt-1 font-normal normal-case tracking-normal`}
          onChange={(e) => setPin(e.target.value)} onBlur={() => pin.trim() && find()} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); find(); } }} />
      </label>
      <input type="hidden" name={`${name}Lat`} value={geo?.lat ?? ''} /><input type="hidden" name={`${name}Lng`} value={geo?.lng ?? ''} />
      <input type="hidden" name={`${name}Country`} value={geo?.country ?? ''} /><input type="hidden" name={`${name}City`} value={geo?.city ?? ''} />
      <p role="status" className={`flex items-center gap-1.5 text-xs ${geo && !msg ? 'text-emerald-700' : 'text-slate-500'}`}>
        <MapPin size={13} className="shrink-0" />
        {busy ? 'Finding on the map…' : geo ? <span>Pinned{geo.city || geo.country ? `: ${[geo.city, geo.country].filter(Boolean).join(', ')}` : ''} ({geo.lat.toFixed(4)}, {geo.lng.toFixed(4)}) · <a className="underline" target="_blank" rel="noopener noreferrer" href={`https://www.google.com/maps?q=${geo.lat},${geo.lng}`}>check in Google Maps</a></span> : 'Not pinned yet. It is found automatically when you leave the field.'}
      </p>
      {msg && <p className="text-xs text-amber-700">{msg}</p>}
      {geo && <iframe title={`Map preview: ${title}`} loading="lazy" className="h-44 w-full rounded-lg border border-slate-200" src={`https://www.openstreetmap.org/export/embed.html?bbox=${geo.lng - d}%2C${geo.lat - d / 2}%2C${geo.lng + d}%2C${geo.lat + d / 2}&layer=mapnik&marker=${geo.lat}%2C${geo.lng}`} />}
    </div>
  );
}
