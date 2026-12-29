import Link from 'next/link';
import { ArrowRight, Check, Clock, Plane, Route, Ship, Truck, Zap } from 'lucide-react';
import FeaturePage from '@/components/FeaturePage';
import FastArt from '@/components/features/FastArt';

export const metadata = { title: 'Fast Delivery', description: 'Air, road and sea options from Vliet Shipping C.V. — choose the speed that fits your cargo and watch it move in real time.' };

const modes = [
  [Plane, 'Air freight', 'Fastest', 'Urgent, high-value or time-critical cargo', '/services/air-freight'],
  [Truck, 'Road transport', 'Fast', 'Door-to-door within Europe and regional routes', '/services/land-transport'],
  [Ship, 'Ocean freight', 'Economical', 'Large, heavy or non-urgent cargo', '/services/ocean-freight'],
] as const;

export default function Page() {
  return (
    <FeaturePage
      path="/fast-delivery" eyebrow="Fast Delivery" title="Speed you can plan around"
      intro="Choose air, road or sea depending on how quickly your cargo has to arrive. We plan the route, handle the paperwork and keep you updated until it is delivered."
      art={<FastArt />}
      pointsTitle="Why shipments with us move quickly"
      points={[
        [Route, 'Smart routing', 'We pick the best route and carrier for your timeline, and re-plan if something changes along the way.'],
        [Zap, 'Fast paperwork', 'Waybills, labels and customs documents are prepared up front so cargo is not held up waiting on forms.'],
        [Clock, 'Live updates', 'Every checkpoint appears on your tracking page, with the estimated delivery date.'],
      ]}
      stepsTitle="From booking to your door"
      steps={[
        ['Tell us what and where', 'Share the cargo details and how fast you need it.'],
        ['We plan the fastest fit', 'Air, road or sea, with the right documents ready.'],
        ['Pickup and departure', 'We collect your cargo and get it moving.'],
        ['Follow it live', 'Track every checkpoint, with your estimated delivery date.'],
        ['Delivered', 'Delivery is confirmed with the receiver.'],
      ]}
      extra={
        <section className="bg-bg py-16">
          <div className="wrap">
            <h2 className="text-center text-3xl font-extrabold">Pick the right speed</h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {modes.map(([I, t, s, d, h]) => (
                <Link key={t} href={h} className="card group p-6 transition hover:-translate-y-1">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-navy text-brand"><I size={20} /></span>
                  <h3 className="mt-4 text-lg font-bold">{t}</h3>
                  <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-brand/15 px-3 py-0.5 text-xs font-bold"><Check size={12} />{s}</p>
                  <p className="mt-3 text-sm text-slate-500">{d}</p>
                  <p className="mt-4 flex items-center gap-1 text-sm font-semibold text-navy">Learn more <ArrowRight size={14} className="text-brand transition group-hover:translate-x-1" /></p>
                </Link>
              ))}
            </div>
            <p className="mt-6 text-center text-xs text-slate-500">Transit times depend on route, customs and carrier schedules. Ask us for an estimate for your shipment.</p>
          </div>
        </section>
      }
    />
  );
}
