import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import PageHero from '@/components/PageHero';
import CtaBand from '@/components/CtaBand';
import { services } from '@/lib/data';

export const metadata = { title: 'Our Services' };

export default function Services() {
  return (
    <main>
      <PageHero eyebrow="What We Do" title="Services Built Around Your Cargo" text="Sea, air, road and warehousing — one partner for every mile." />
      <section className="wrap grid gap-6 py-16 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <Link key={s.slug} href={`/services/${s.slug}`} className="card p-4 transition hover:-translate-y-1">
            <Image src={`/images/${s.img}.jpeg`} alt={s.title} width={400} height={260} className="aspect-3/2 w-full rounded-xl object-cover" />
            <h2 className="mt-4 text-lg font-bold">{s.title}</h2>
            <p className="mt-2 text-sm text-slate-500">{s.short}</p>
            <span className="mt-3 flex items-center gap-1 text-sm font-semibold text-brand">Learn More <ArrowRight size={14} /></span>
          </Link>
        ))}
      </section>
      <CtaBand />
    </main>
  );
}
