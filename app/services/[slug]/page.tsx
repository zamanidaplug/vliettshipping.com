import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Check } from 'lucide-react';
import PageHero from '@/components/PageHero';
import CtaBand from '@/components/CtaBand';
import { services } from '@/lib/data';

export const generateStaticParams = () => services.map((s) => ({ slug: s.slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = services.find((x) => x.slug === slug);
  return { title: s?.title, description: s?.short };
}

export default async function Service({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = services.find((x) => x.slug === slug);
  if (!s) notFound();
  return (
    <main>
      <PageHero eyebrow="Our Services" title={s.title} text={s.short} />
      <section className="wrap grid gap-12 py-16 lg:grid-cols-[1fr_340px]">
        <div>
          <Image src={`/images/${s.img}.jpeg`} alt={s.title} width={900} height={500} priority className="aspect-16/9 w-full rounded-2xl object-cover" />
          <div className="mt-8 space-y-5 text-[15px] leading-relaxed text-slate-600">{s.body.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}</div>
          <h2 className="mt-10 text-2xl font-extrabold">What’s included</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {s.included.map((t) => <li key={t} className="flex items-center gap-3 text-sm"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand/15 text-brand"><Check size={12} /></span>{t}</li>)}
          </ul>
        </div>
        <aside className="space-y-6">
          <div className="card p-6"><h3 className="font-bold">All Services</h3>
            <ul className="mt-3 space-y-1 text-sm">{services.map((x) => <li key={x.slug}><Link href={`/services/${x.slug}`} className={`block rounded-lg px-3 py-2 hover:bg-bg ${x.slug === s.slug ? 'bg-bg font-semibold text-brand' : ''}`}>{x.title}</Link></li>)}</ul></div>
          <div className="rounded-2xl bg-navy p-6 text-white"><h3 className="font-bold">Talk to a specialist</h3><p className="mt-2 text-sm text-white/60">Get a tailored quote within one business hour.</p><Link href="/contact" className="btn btn-brand mt-4">Get a Quote</Link></div>
          <div className="card p-6"><h3 className="font-bold">Track a shipment</h3><p className="mt-2 text-sm text-slate-500">Already shipping with us? Check live status.</p><Link href="/track" className="btn btn-dark mt-4">Track Shipment</Link></div>
        </aside>
      </section>
      <CtaBand />
    </main>
  );
}
