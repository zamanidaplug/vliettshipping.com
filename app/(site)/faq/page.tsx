import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import PageHero from '@/components/PageHero';
import CtaBand from '@/components/CtaBand';
import { faqs } from '@/lib/faq';

export const metadata = { title: 'FAQ', description: 'Answers to common questions about tracking, labels, customs, insurance and shipping with Vliet Shipping C.V.' };

export default function Faq() {
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.flatMap((g) => g.items).map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })) };
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <PageHero eyebrow="Help Center" title="Frequently Asked Questions" text="Quick answers about tracking, documents, customs and shipping. Can’t find yours? Just ask." />
      <section className="wrap max-w-3xl! py-16">
        <nav aria-label="Topics" className="mb-10 flex flex-wrap gap-2">
          {faqs.map((g) => <a key={g.group} href={`#${g.group.split(' ')[0].toLowerCase()}`} className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm font-semibold hover:border-brand">{g.group}</a>)}
        </nav>
        {faqs.map((g) => (
          <div key={g.group} id={g.group.split(' ')[0].toLowerCase()} className="mb-10 scroll-mt-24">
            <h2 className="mb-4 font-display text-xl font-bold">{g.group}</h2>
            <div className="space-y-3">
              {g.items.map((i) => (
                <details key={i.q} className="card group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-[15px] font-semibold">{i.q}<ChevronDown size={18} className="shrink-0 text-brand transition group-open:rotate-180" /></summary>
                  <p className="px-5 pb-5 text-sm leading-relaxed text-slate-600">{i.a}</p>
                </details>
              ))}
            </div>
          </div>
        ))}
        <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
          <div><p className="font-bold">Still have a question?</p><p className="text-sm text-slate-500">Our team is happy to help.</p></div>
          <div className="flex gap-3"><Link href="/contact" className="btn btn-brand">Contact Us</Link><Link href="/track" className="btn btn-dark">Track Shipment</Link></div>
        </div>
      </section>
      <CtaBand />
    </main>
  );
}
