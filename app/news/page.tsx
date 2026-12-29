import Image from 'next/image';
import PageHero from '@/components/PageHero';
import { news } from '@/lib/data';

export const metadata = { title: 'News & Insights' };

export default function News() {
  return (
    <main>
      <PageHero eyebrow="News & Insights" title="Latest From Vliet Shipping" text="Route announcements, operational updates and practical insights from the world of international logistics." />
      <section className="wrap grid gap-6 py-16 md:grid-cols-3">
        {news.map((n) => (
          <article key={n.slug} className="card overflow-hidden">
            <Image src="/images/video-poster.jpeg" alt={n.title} width={500} height={300} className="aspect-5/3 w-full object-cover" />
            <div className="p-6"><p className="text-xs text-slate-400">{n.date} · 1 min read</p><h2 className="mt-2 text-lg font-bold leading-snug">{n.title}</h2><p className="mt-2 text-sm text-slate-500">{n.excerpt}</p></div>
          </article>
        ))}
      </section>
      <section className="bg-navy py-14 text-center text-white"><div className="wrap max-w-xl!">
        <p className="eyebrow">Newsletter</p><h2 className="mt-3 text-3xl font-extrabold">Logistics insights in your inbox</h2>
        <p className="mt-3 text-sm text-white/60">Route launches, customs changes and practical shipping advice — once a month, no spam, unsubscribe anytime.</p></div></section>
    </main>
  );
}
