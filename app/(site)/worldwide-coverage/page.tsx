import { Building2, Globe, Handshake, Headphones, Users } from 'lucide-react';
import FeaturePage from '@/components/FeaturePage';
import WorldArt from '@/components/features/WorldArt';

export const metadata = { title: 'Worldwide Coverage', description: 'Vliet Shipping C.V. ships from Rotterdam to destinations across the world through a network of trusted partners.' };

export default function Page() {
  return (
    <FeaturePage
      path="/worldwide-coverage" eyebrow="Worldwide Coverage" title="Rotterdam to the rest of the world"
      intro="From our base in the Netherlands we connect businesses with destinations on every continent, through a network of carriers, agents and partners we know and trust."
      art={<div className="rounded-2xl ring-1 ring-white/10"><WorldArt /></div>}
      pointsTitle="One partner, a global network"
      points={[
        [Globe, 'Global reach', 'Air, sea and road connections that link Europe with the Americas, Africa, the Middle East, Asia and Oceania.'],
        [Handshake, 'Trusted partners', 'Local agents handle collection, customs and delivery at the destination, so your cargo is never in unfamiliar hands.'],
        [Headphones, 'One point of contact', 'You deal with us from booking to delivery, whichever countries your cargo passes through.'],
      ]}
      stepsTitle="How an international shipment works"
      steps={[
        ['Book with us', 'Tell us the origin, destination and what you are sending.'],
        ['Documents prepared', 'Waybill, label and customs paperwork for both countries.'],
        ['Main transport', 'Your cargo travels by air, sea or road on the best route.'],
        ['Customs and local delivery', 'Our partners clear it and deliver to the receiver.'],
        ['Track it all the way', 'One tracking number shows every checkpoint worldwide.'],
      ]}
      extra={
        <section className="wrap py-16">
          <div className="grid gap-8 lg:grid-cols-[1fr_320px] lg:items-center">
            <div className="card overflow-hidden p-2"><WorldArt light /></div>
            <div className="space-y-5">
              <div className="flex items-center gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand/15 text-brand"><Globe size={22} /></span><div><p className="text-2xl font-extrabold">120+</p><p className="text-sm text-slate-500">Countries covered</p></div></div>
              <div className="flex items-center gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand/15 text-brand"><Users size={22} /></span><div><p className="text-2xl font-extrabold">320+</p><p className="text-sm text-slate-500">Global partners</p></div></div>
              <div className="flex items-center gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand/15 text-brand"><Building2 size={22} /></span><div><p className="text-2xl font-extrabold">Rhoon, NL</p><p className="text-sm text-slate-500">Our home base</p></div></div>
              <p className="text-xs text-slate-500">The map is an illustration of our network, with example cities. Ask us about your specific route.</p>
            </div>
          </div>
        </section>
      }
    />
  );
}
