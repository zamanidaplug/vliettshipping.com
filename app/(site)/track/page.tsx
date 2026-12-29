import { Clock, FileText, Headphones } from 'lucide-react';
import PageHero from '@/components/PageHero';
import { company } from '@/lib/data';
import RouteMap from '@/components/RouteMap';
import { fmtDate, getShipment } from '@/lib/shipments';

export const metadata = { title: 'Track Your Shipment' };

export default async function Track({ searchParams }: { searchParams: Promise<{ tracking_number?: string }> }) {
  const q = (await searchParams).tracking_number?.trim();
  const s = q ? await getShipment(q) : undefined;
  const info = [[Clock, 'Real-Time Status', 'Every checkpoint of your shipment is published to this page in real time, from booking to delivery.'], [FileText, 'Documents Included', 'Download your invoice and shipping label straight from the tracking page whenever you need them.'], [Headphones, '24/7 Support', `Questions about a shipment? Our support team is available around the clock at ${company.phone}.`]] as const;
  return (
    <main>
      <PageHero eyebrow="Shipment Tracking" title="Track Your Shipment" text="Enter your tracking number below to get real-time updates, the full journey history and the estimated delivery date of your cargo." />
      <section className="wrap -mt-8 max-w-3xl!">
        <form className="card flex flex-col gap-3 p-4 sm:flex-row">
          <input name="tracking_number" defaultValue={q} required placeholder="Enter Tracking Number" aria-label="Tracking number" className="h-12 flex-1 rounded-xl border border-slate-200 px-4 text-sm outline-none focus:ring-2 focus:ring-brand" />
          <button className="btn btn-brand h-12 justify-center">Track Shipment</button>
        </form>
        <p className="mt-3 text-center text-xs text-slate-500">Your tracking number was sent to you in the booking confirmation email and is printed on the shipping label.</p>
        {q && !s && <div role="status" className="card mt-6 p-6 text-sm"><b>{q}</b><p className="mt-2 text-slate-500">No shipment found for this number yet. Please check it and try again, or contact support.</p></div>}
        {s && (
          <div role="status" className="card mt-6 p-6 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><p className="text-xs font-bold uppercase tracking-widest text-slate-500">Tracking number</p><p className="font-display text-xl font-bold">{s.code}</p></div>
              <span className="rounded-full bg-brand/15 px-3 py-1 text-xs font-bold text-navy">{s.status}</span>
            </div>
            <div className="mt-5"><RouteMap s={s} /></div>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              {([['From', `${s.origin.label}, ${s.origin.region}, ${s.origin.country}`], ['To', `${s.dest.label}, ${s.dest.region}, ${s.dest.country}`], ['Receiver', s.to.name], ['Service', `${s.mode} · ${s.pkg} · ${s.weight}`], ['Reference', s.reference], ['Contents', s.contents], ...(s.eta ? [['Estimated delivery', fmtDate(s.eta)]] : [])] as [string, string][]).map(([k, v]) => <div key={k}><dt className="text-xs font-bold uppercase tracking-widest text-slate-500">{k}</dt><dd className="mt-1 font-medium">{v}</dd></div>)}
            </dl>
            {!!s.checkpoints?.length && (
              <ol className="mt-6 space-y-4 border-l-2 border-slate-200 pl-5">
                {[...s.checkpoints].reverse().map((c, i) => (
                  <li key={i} className="relative"><span className={`absolute -left-[27px] top-1 h-3 w-3 rounded-full ${i ? 'bg-slate-300' : 'bg-brand'}`} /><b>{c.status}</b> · {c.location}<br /><span className="text-xs text-slate-500">{fmtDate(c.at, true)}{c.note ? ` — ${c.note}` : ''}</span></li>
                ))}
              </ol>
            )}
            <div className="mt-6 flex flex-wrap gap-3"><a href={`/api/label/${s.code}`} className="btn btn-brand">Download shipping label (PDF)</a><a href={`/api/waybill/${s.code}`} className="btn btn-dark">Download waybill (PDF)</a></div>
          </div>
        )}
      </section>
      <section className="wrap grid gap-6 py-16 md:grid-cols-3">
        {info.map(([I, t, d]) => <div key={t} className="card p-6"><span className="grid h-10 w-10 place-items-center rounded-lg bg-brand/15 text-brand"><I size={18} /></span><h2 className="mt-4 font-bold">{t}</h2><p className="mt-2 text-sm text-slate-500">{d}</p></div>)}
      </section>
    </main>
  );
}
