import { ArrowRight, Clock, Download, FileText, Headphones, MapPin, Package } from 'lucide-react';
import CopyCode from '@/components/CopyCode';
import RouteMap from '@/components/RouteMap';
import MapFrame from './MapFrame';
import ProgressSteps from './ProgressSteps';
import ShareButtons from './ShareButtons';
import { getCompany } from '@/lib/site';
import { fmtDate, short, type Shipment } from '@/lib/shipments';

const card = 'card p-5 lg:p-6';
const h2 = 'mb-4 font-display text-base font-bold lg:text-lg';
const tag = 'mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-slate-500';

export default async function Result({ s }: { s: Shipment }) {
  const company = await getCompany();
  const cps = [...(s.checkpoints ?? [])].reverse();
  const details = ([
    ['From', s.origin.label], ['To', s.dest.label], ['Sender', s.from.name], ['Receiver', s.to.name],
    ['Service', [s.mode, s.pkg].filter(Boolean).join(' · ')], ['Quantity', s.qty ? String(s.qty) : ''], ['Weight', s.weight ?? ''], ['Ship date', fmtDate(s.date)], ['Contents', s.contents ?? ''],
  ] as [string, string][]).filter(([, v]) => v);
  const dl = (cls: string) => (
    <div className={cls}>
      <a href={`/api/label/${s.code}`} className="btn btn-brand w-full justify-center"><Download size={16} />Shipping label</a>
      <a href={`/api/waybill/${s.code}`} className="btn btn-dark w-full justify-center"><FileText size={16} />Waybill</a>
    </div>
  );
  return (
    <div role="status" className="wrap space-y-4 pb-28 pt-6 lg:space-y-6 lg:pb-12 lg:pt-10">
      {/* summary strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-6">
        <div className={`${card} col-span-2 lg:col-span-1`}><p className={tag}><Package size={13} />Tracking number</p><p className="font-display text-xl font-extrabold"><CopyCode code={s.code} /></p></div>
        <div className={card}><p className={tag}>Status</p><span className="inline-block rounded-full bg-brand px-3 py-1 text-sm font-bold text-navy">{s.status}</span></div>
        <div className={card}><p className={tag}><Clock size={13} />{cps.length ? 'Last update' : 'Ship date'}</p><p className="font-bold">{cps.length ? fmtDate(cps[0].at, true) : fmtDate(s.date)}</p></div>
        <div className={`${card} col-span-2 lg:col-span-1`}><p className={tag}><MapPin size={13} />Route</p><p className="flex items-center gap-2 font-bold"><span className="truncate">{short(s.origin)}</span><ArrowRight size={14} className="shrink-0 text-brand" /><span className="truncate">{short(s.dest)}</span></p></div>
      </div>

      <div className={card}><ProgressSteps status={s.status} /></div>

      {/* map + timeline */}
      <div className="grid gap-4 lg:grid-cols-3 lg:gap-6">
        <div className="card overflow-hidden lg:col-span-2">
          <div className="hidden lg:block"><MapFrame><RouteMap s={s} w={960} h={540} u={1.3} /></MapFrame></div>
          <div className="lg:hidden"><MapFrame><RouteMap s={s} w={420} h={400} u={1.2} /></MapFrame></div>
        </div>
        <section className={card}>
          <h2 className={h2}>Tracking history</h2>
          {cps.length ? (
            <ol className="space-y-4 border-l-2 border-slate-200 pl-5 text-sm">
              {cps.map((c, i) => (
                <li key={i} className="relative"><span className={`absolute -left-[27px] top-1 h-3 w-3 rounded-full ${i ? 'bg-slate-300' : 'bg-brand ring-4 ring-brand/25'}`} /><b>{c.status}</b> · {c.location}<br /><span className="text-xs text-slate-500">{fmtDate(c.at, true)}{c.note ? ` — ${c.note}` : ''}</span></li>
              ))}
            </ol>
          ) : <p className="text-sm text-slate-500">Your shipment has been booked. Updates will appear here as it moves.</p>}
        </section>
      </div>

      {/* details + documents */}
      <div className="grid gap-4 lg:grid-cols-3 lg:gap-6">
        <section className={`${card} lg:col-span-2`}>
          <h2 className={h2}>Shipment details</h2>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm lg:grid-cols-3">
            {details.map(([k, v]) => <div key={k} className={k === 'From' || k === 'To' || k === 'Contents' ? 'col-span-2 lg:col-span-1 break-words' : ''}><dt className="text-xs font-bold uppercase tracking-widest text-slate-500">{k}</dt><dd className="mt-0.5 font-medium">{v}</dd></div>)}
          </dl>
        </section>
        <section className={card}>
          <h2 className={h2}>Documents &amp; sharing</h2>
          {dl('hidden space-y-3 lg:block')}
          <div className="lg:mt-3"><ShareButtons code={s.code} /></div>
          <p className="mt-4 flex items-start gap-2 text-xs text-slate-500"><Headphones size={14} className="mt-0.5 shrink-0" />Questions? Call {company.phone}.</p>
        </section>
      </div>

      {/* phones: downloads always within thumb reach */}
      {dl('fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-slate-200 bg-white/95 p-3 backdrop-blur lg:hidden')}
    </div>
  );
}
