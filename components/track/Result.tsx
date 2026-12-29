import { Clock, Download, FileText, Headphones } from 'lucide-react';
import CopyCode from '@/components/CopyCode';
import RouteMap from '@/components/RouteMap';
import MapFrame from './MapFrame';
import ProgressSteps from './ProgressSteps';
import ShareButtons from './ShareButtons';
import { company } from '@/lib/data';
import { fmtDate, type Shipment } from '@/lib/shipments';

const card = 'lg:card lg:p-6';
const h2 = 'mb-4 font-display text-base font-bold lg:text-lg';

export default function Result({ s }: { s: Shipment }) {
  const cps = [...(s.checkpoints ?? [])].reverse();
  const details: [string, string][] = [
    ['From', `${s.origin.label}, ${s.origin.region}, ${s.origin.country}`], ['To', `${s.dest.label}, ${s.dest.region}, ${s.dest.country}`],
    ['Receiver', s.to.name], ['Service', `${s.mode} · ${s.pkg} · ${s.weight}`], ['Pieces', String(s.pieces)], ['Reference', s.reference], ['Contents', s.contents], ['Ship date', fmtDate(s.date)],
  ];
  return (
    <div role="status">
      <div className="hidden lg:block"><MapFrame><RouteMap s={s} w={1440} h={500} u={1.5} /></MapFrame></div>
      <div className="lg:hidden"><MapFrame><RouteMap s={s} w={420} h={460} u={1.2} /></MapFrame></div>

      <section className="relative z-10 -mt-7 animate-[sheet-up_.55s_cubic-bezier(.22,1,.36,1)] rounded-t-3xl bg-white shadow-[0_-10px_30px_-10px_rgba(9,18,35,.25)] lg:mt-0 lg:rounded-none lg:bg-transparent lg:shadow-none">
        <div className="wrap py-5 lg:py-10">
          <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-200 lg:hidden" />
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Tracking number</p>
              <p className="font-display text-2xl font-extrabold lg:text-3xl"><CopyCode code={s.code} /></p>
            </div>
            <div className="flex items-center gap-6">
              {s.eta && <div><p className="text-xs font-bold uppercase tracking-widest text-slate-500">Estimated delivery</p><p className="flex items-center gap-1.5 font-bold"><Clock size={16} className="text-brand" />{fmtDate(s.eta)}</p></div>}
              <span className="rounded-full bg-brand px-4 py-1.5 text-sm font-bold text-navy">{s.status}</span>
            </div>
          </div>

          <div className="mt-6 lg:card lg:p-6"><ProgressSteps status={s.status} /></div>

          <div className="mt-8 grid gap-8 lg:grid-cols-3 lg:gap-6">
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

            <section className={card}>
              <h2 className={h2}>Shipment details</h2>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
                {details.map(([k, v]) => <div key={k} className={k === 'From' || k === 'To' || k === 'Contents' ? 'col-span-2' : ''}><dt className="text-xs font-bold uppercase tracking-widest text-slate-500">{k}</dt><dd className="mt-0.5 font-medium">{v}</dd></div>)}
              </dl>
            </section>

            <section className={card}>
              <h2 className={h2}>Documents &amp; sharing</h2>
              <div className="space-y-3">
                <a href={`/api/label/${s.code}`} className="btn btn-brand w-full justify-center"><Download size={16} />Shipping label (PDF)</a>
                <a href={`/api/waybill/${s.code}`} className="btn btn-dark w-full justify-center"><FileText size={16} />Waybill (PDF)</a>
                <ShareButtons code={s.code} />
                <p className="flex items-start gap-2 pt-2 text-xs text-slate-500"><Headphones size={14} className="mt-0.5 shrink-0" />Questions? Call {company.phone}.</p>
              </div>
            </section>
          </div>
        </div>
      </section>
    </div>
  );
}
