import Link from 'next/link';
import { MapPin } from 'lucide-react';
import PageHero from '@/components/PageHero';
import { jobs } from '@/lib/data';

export const metadata = { title: 'Careers' };

export default function Careers() {
  return (
    <main>
      <PageHero eyebrow="Careers" title="Build Your Career in Logistics" text="We're a close-knit team at the heart of Europe's largest port. If you take pride in keeping promises — to customers and colleagues — you'll fit right in." />
      <section className="wrap grid gap-6 py-16 md:grid-cols-3">
        {[['Small Team, Big Impact', 'Your work is visible from day one — no anonymous cog-in-the-machine roles here.'], ['International Environment', 'Work daily with carriers, customs and customers across 120+ countries.'], ['Room to Grow', 'Training budget, certifications paid, and internal moves actively encouraged.']].map(([t, d]) => <div key={t} className="card p-6"><h2 className="font-bold">{t}</h2><p className="mt-2 text-sm text-slate-500">{d}</p></div>)}
      </section>
      <section className="wrap pb-20"><h2 className="text-3xl font-extrabold">Open Positions</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {jobs.map((j) => (
            <Link key={j.slug} href="/contact" className="card p-6 transition hover:-translate-y-1"><h3 className="font-bold">{j.title}</h3>
              <p className="mt-3 flex items-center gap-1 text-xs text-slate-500"><MapPin size={12} />Rhoon / Rotterdam, Netherlands</p>
              <p className="mt-1 text-xs text-slate-500">Full-time · {j.dept}</p><p className="mt-1 text-xs font-semibold">{j.pay}</p>
              <span className="mt-4 block text-sm font-semibold text-brand">View & Apply →</span></Link>))}
        </div></section>
    </main>
  );
}
