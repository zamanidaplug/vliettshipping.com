import { Clock, FileText, Headphones } from 'lucide-react';
import PageHero from '@/components/PageHero';
import Result from '@/components/track/Result';
import { getCompany } from '@/lib/site';
import { getShipment } from '@/lib/shipments';

export const metadata = { title: 'Track Your Shipment' };

const Form = ({ q, compact }: { q?: string; compact?: boolean }) => (
  <form className={compact ? 'wrap flex flex-col gap-2 sm:flex-row' : 'card flex flex-col gap-3 p-4 sm:flex-row'}>
    <input name="tracking_number" defaultValue={q} required placeholder="Enter Tracking Number" aria-label="Tracking number" className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-navy outline-none focus:ring-2 focus:ring-brand sm:flex-1" />
    <button className="btn btn-brand h-12 justify-center whitespace-nowrap">Track Shipment</button>
  </form>
);

export default async function Track({ searchParams }: { searchParams: Promise<{ tracking_number?: string }> }) {
  const q = (await searchParams).tracking_number?.trim();
  const s = q ? await getShipment(q) : undefined;
  const company = await getCompany();
  const info = [[Clock, 'Real-Time Status', 'Every checkpoint of your shipment is published to this page in real time, from booking to delivery.'], [FileText, 'Documents Included', 'Download your shipping label and waybill straight from the tracking page whenever you need them.'], [Headphones, '24/7 Support', `Questions about a shipment? Our support team is available around the clock at ${company.phone}.`]] as const;
  return (
    <main>
      {s ? (
        <>
          <section className="bg-navy py-4"><Form q={q} compact /></section>
          <Result s={s} />
        </>
      ) : (
        <>
          <PageHero eyebrow="Shipment Tracking" title="Track Your Shipment" text="Enter your tracking number below to get real-time updates, the full journey history and the estimated delivery date of your cargo." />
          <section className="wrap -mt-8 max-w-3xl!">
            <Form q={q} />
            <p className="mt-3 text-center text-xs text-slate-500">Your tracking number was sent to you in the booking confirmation email and is printed on the shipping label.</p>
            {q && <div role="status" className="card mt-6 p-6 text-sm"><b>{q}</b><p className="mt-2 text-slate-500">No shipment found for this number yet. Please check it and try again, or contact support.</p></div>}
          </section>
        </>
      )}
      <section className="wrap grid gap-6 py-16 md:grid-cols-3">
        {info.map(([I, t, d]) => <div key={t} className="card p-6"><span className="grid h-10 w-10 place-items-center rounded-lg bg-brand/15 text-brand"><I size={18} /></span><h2 className="mt-4 font-bold">{t}</h2><p className="mt-2 text-sm text-slate-500">{d}</p></div>)}
      </section>
    </main>
  );
}
