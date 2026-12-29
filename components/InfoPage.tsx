import Link from 'next/link';
import { Check } from 'lucide-react';
import PageHero from '@/components/PageHero';
import CtaBand from '@/components/CtaBand';

export type Block = { title: string; text?: string; items?: string[] };

export default function InfoPage({ eyebrow, title, intro, blocks, note }: { eyebrow: string; title: string; intro: string; blocks: Block[]; note: string }) {
  return (
    <main>
      <PageHero eyebrow={eyebrow} title={title} text={intro} />
      <section className="wrap grid gap-6 py-16 md:grid-cols-2">
        {blocks.map((b) => (
          <div key={b.title} className="card p-6">
            <h2 className="font-display text-xl font-bold">{b.title}</h2>
            {b.text && <p className="mt-3 text-[15px] leading-relaxed text-slate-600">{b.text}</p>}
            {b.items && <ul className="mt-4 space-y-2.5">{b.items.map((t) => <li key={t} className="flex gap-3 text-sm"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand/15 text-brand"><Check size={11} /></span>{t}</li>)}</ul>}
          </div>
        ))}
        <p className="rounded-xl bg-slate-100 p-5 text-xs leading-relaxed text-slate-500 md:col-span-2">{note} Questions? <Link href="/contact" className="font-semibold underline">Contact our team</Link>.</p>
      </section>
      <CtaBand />
    </main>
  );
}
