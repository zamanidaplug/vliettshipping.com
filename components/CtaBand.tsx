import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Clock, ShieldCheck, Headphones } from 'lucide-react';

const perks = [[Clock, 'Fast & Reliable', 'On-time delivery guaranteed'], [ShieldCheck, 'Secure Handling', 'Your cargo is safe with us'], [Headphones, '24/7 Support', "We're here to help you anytime"]] as const;

export default function CtaBand() {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <Image src="/images/hero-port.jpeg" alt="" fill className="object-cover opacity-10" />
      <div className="wrap relative grid gap-10 py-16 md:grid-cols-2 md:items-center">
        <div>
          <h2 className="text-3xl font-extrabold md:text-4xl">Ready to Ship Your Cargo?</h2>
          <p className="mt-3 text-sm text-white/60">Get in touch with us today and experience world-class shipping services.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/contact" className="btn btn-brand">Get a Quote <ArrowRight size={16} /></Link>
            <Link href="/track" className="btn border border-white/20 text-white hover:bg-white/10">Track Shipment <ArrowRight size={16} /></Link>
          </div>
        </div>
        <div className="grid gap-6 sm:grid-cols-3">
          {perks.map(([I, t, d]) => (
            <div key={t}><span className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 text-brand"><I size={16} /></span>
              <p className="mt-3 text-sm font-bold">{t}</p><p className="mt-1 text-xs text-white/50">{d}</p></div>
          ))}
        </div>
      </div>
    </section>
  );
}
