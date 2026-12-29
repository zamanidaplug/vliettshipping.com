import Image from 'next/image';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import CtaBand from '@/components/CtaBand';
import { services } from '@/lib/data';

export const metadata = { title: 'About Us', description: 'Rotterdam-based logistics company connecting European businesses to the world.' };

const miles = [['2011', 'Founded in Rhoon', 'Vliet Shipping opens its first forwarding desk serving exporters in the Rotterdam port area.'], ['2014', 'European road network', 'Daily groupage departures launched to Germany, France and the Benelux with fixed linehaul schedules.'], ['2017', 'Bonded warehouse', 'Opening of our 12,000 m² AEO-certified customs warehouse with WMS-driven fulfilment.'], ['2020', 'Air freight desk', 'IATA accreditation and block space agreements bring guaranteed uplift from Schiphol and Frankfurt.'], ['2023', 'Digital tracking platform', 'Launch of real-time shipment tracking with automated email and SMS notifications for every customer.'], ['2026', 'Sustainable logistics', 'Commitment to a 35% fleet-emission reduction by 2027 through biofuels and electric last-mile delivery.']];
const stats = [['120+', 'Countries Covered'], ['320+', 'Global Partners'], ['50,000+', 'Shipments Annually'], ['99.2%', 'On-Time Delivery']];

export default function About() {
  return (
    <main>
      <PageHero eyebrow="About Us" title="Delivering Excellence Across Every Mile" text="From our home port of Rotterdam we move cargo for businesses across 120+ countries — with the precision of a large forwarder and the personal commitment of a family company." />
      <section className="wrap grid items-center gap-12 py-16 md:grid-cols-2">
        <div className="space-y-4 text-[15px] leading-relaxed text-slate-600">
          <p className="eyebrow">Our Story</p>
          <h2 className="text-3xl font-extrabold text-ink">Built at the Gateway to Europe</h2>
          <p>Vliet Shipping C.V. was founded in Rhoon, on the southern edge of the Port of Rotterdam — Europe’s largest and busiest port. What began as a small forwarding desk serving local exporters has grown into a full-service logistics provider moving tens of thousands of shipments every year by sea, air, road and rail.</p>
          <p>Our roots shape how we work. In the port, promises are measured in sailing schedules and gate closings, not good intentions. We built our operation around that discipline: conservative routings, redundant carrier relationships, and an operations team that escalates exceptions within two hours instead of letting them wait.</p>
          <p>Today we serve manufacturers, wholesalers and e-commerce businesses across Europe and beyond — with a 99.2% on-time record we defend jealously, and a tracking platform that gives every customer the same live view our own dispatchers use.</p>
        </div>
        <div className="relative"><Image src="/images/about-warehouse.jpeg" alt="Inside the Vliet Shipping bonded warehouse in Rotterdam" width={640} height={520} className="aspect-5/4 w-full rounded-2xl object-cover" />
          <div className="card absolute -bottom-6 left-6 p-4"><b className="font-display text-lg">10,000+</b><p className="text-[11px] text-slate-500">Shipments Delivered Successfully</p></div></div>
      </section>
      <section className="bg-white py-16"><div className="wrap">
        <div className="text-center"><p className="eyebrow">What Drives Us</p><h2 className="mt-3 text-3xl font-extrabold">Mission, Vision & Values</h2></div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[['Our Mission', 'To make world-class logistics accessible to every business — combining the reach of a global network with the responsiveness and accountability of a personal partner.'], ['Our Vision', 'To be the most trusted independent logistics partner in the Benelux: the company businesses call first when a shipment absolutely has to arrive as promised.'], ['Our Values', 'Reliability before growth. Transparency before convenience. We communicate proactively — especially when something goes wrong — and we treat your cargo as if it were our own.']].map(([t, d]) => (
            <div key={t} className="card p-7"><h3 className="text-lg font-bold">{t}</h3><p className="mt-3 text-sm leading-relaxed text-slate-500">{d}</p></div>))}
        </div></div></section>
      <section className="wrap py-16">
        <div className="text-center"><p className="eyebrow">Our Journey</p><h2 className="mt-3 text-3xl font-extrabold">Milestones That Shaped Us</h2></div>
        <ol className="mx-auto mt-10 max-w-2xl space-y-6 border-l-2 border-brand/30 pl-8">
          {miles.map(([y, t, d]) => <li key={y} className="relative"><span className="absolute -left-[41px] top-1 h-4 w-4 rounded-full border-4 border-bg bg-brand" /><b className="text-brand">{y}</b><h3 className="font-bold">{t}</h3><p className="text-sm text-slate-500">{d}</p></li>)}
        </ol>
      </section>
      <section className="bg-navy py-12 text-white"><div className="wrap grid grid-cols-2 gap-6 text-center md:grid-cols-4">
        {stats.map(([n, l]) => <div key={l}><b className="font-display text-3xl text-brand">{n}</b><p className="mt-1 text-xs text-white/60">{l}</p></div>)}</div></section>
      <section className="wrap py-16"><blockquote className="mx-auto max-w-3xl text-center">
        <p className="font-display text-xl font-semibold leading-relaxed">“Anyone can move a container when everything goes right. You learn who your logistics partner really is the day a vessel misses its connection. Our promise is simple: you will hear it from us first, with a solution already in motion.”</p>
        <footer className="mt-4 text-sm"><b>M. van der Vliet</b><span className="block text-slate-500">Founder & Managing Director</span></footer></blockquote></section>
      <section className="wrap pb-16"><div className="flex items-center justify-between"><h2 className="text-2xl font-extrabold">Services Built Around Your Cargo</h2><Link href="/services" className="btn btn-ghost">View All Services</Link></div>
        <div className="mt-6 flex flex-wrap gap-3">{services.map((s) => <Link key={s.slug} href={`/services/${s.slug}`} className="card px-5 py-3 text-sm font-bold hover:text-brand">{s.title}</Link>)}</div></section>
      <CtaBand />
    </main>
  );
}
