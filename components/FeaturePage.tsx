import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import CtaBand from '@/components/CtaBand';

type Icon = React.ElementType;
export type Point = [Icon, string, string];

const others = [['/secure-cargo', 'Secure Your Cargo'], ['/fast-delivery', 'Fast Delivery'], ['/worldwide-coverage', 'Worldwide Coverage']] as const;

export default function FeaturePage({ path, eyebrow, title, intro, art, pointsTitle, points, stepsTitle, steps, extra }: {
  path: string; eyebrow: string; title: string; intro: string; art: React.ReactNode;
  pointsTitle: string; points: Point[]; stepsTitle: string; steps: [string, string][]; extra?: React.ReactNode;
}) {
  return (
    <main>
      <section className="overflow-hidden bg-navy text-white">
        <div className="wrap grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-20">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="mt-3 text-4xl font-extrabold leading-tight md:text-5xl">{title}</h1>
            <p className="mt-4 max-w-lg text-white/70">{intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/track" className="btn btn-brand">Track Your Shipment <ArrowRight size={16} /></Link>
              <Link href="/contact" className="btn border border-white/20 text-white hover:bg-white/10">Get a Quote</Link>
            </div>
          </div>
          <div className="mx-auto w-full max-w-md lg:max-w-none">{art}</div>
        </div>
      </section>

      <section className="wrap py-16">
        <h2 className="text-center text-3xl font-extrabold">{pointsTitle}</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {points.map(([I, t, d]) => (
            <div key={t} className="card p-6">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand/15 text-brand"><I size={20} /></span>
              <h3 className="mt-4 text-lg font-bold">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="wrap">
          <h2 className="text-center text-3xl font-extrabold">{stepsTitle}</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-5">
            {steps.map(([t, d], i) => (
              <li key={t} className="relative rounded-2xl border border-slate-100 bg-bg p-5">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-navy text-sm font-bold text-brand">{i + 1}</span>
                <h3 className="mt-3 font-bold">{t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 text-center"><Link href="/track" className="btn btn-brand">Track Your Shipment <ArrowRight size={16} /></Link></div>
        </div>
      </section>

      {extra}

      <section className="wrap py-16">
        <h2 className="text-2xl font-extrabold">More from Vliet Shipping</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {others.filter(([h]) => h !== path).map(([h, l]) => <Link key={h} href={h} className="card flex items-center justify-between p-5 font-bold transition hover:-translate-y-0.5">{l}<ArrowRight size={18} className="text-brand" /></Link>)}
        </div>
      </section>
      <CtaBand />
    </main>
  );
}
