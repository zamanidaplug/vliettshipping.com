import { notFound } from 'next/navigation';
import PageHero from '@/components/PageHero';

// ponytail: placeholder legal text — replace with the real copy of the original pages.
const pages: Record<string, string> = { terms: 'Terms & Conditions', 'privacy-policy': 'Privacy Policy' };

export default async function Legal({ params }: { params: Promise<{ slug: string }> }) {
  const title = pages[(await params).slug];
  if (!title) notFound();
  return (<main><PageHero eyebrow="Legal" title={title} /><section className="wrap max-w-3xl! py-16 text-sm leading-relaxed text-slate-600"><p>Content for {title} will be added here.</p></section></main>);
}
