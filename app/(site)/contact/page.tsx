import { Mail, MapPin, Phone } from 'lucide-react';
import PageHero from '@/components/PageHero';
import ContactForm from '@/components/ContactForm';
import FindUs from '@/components/FindUs';
import { getCompany, telHref } from '@/lib/site';

export const metadata = { title: 'Contact Us' };

export default async function Contact() {
  const company = await getCompany();
  const items = [[Phone, 'Call Us', company.phone, telHref(company.phone)], [Mail, 'Email Us', company.email, `mailto:${company.email}`], [MapPin, 'Visit Us', company.locations.length > 1 ? `${company.address} (+${company.locations.length - 1} more below)` : company.address, undefined]] as const;
  return (
    <main>
      <PageHero eyebrow="Contact Us" title="Let's Move Your Cargo" text="Request a quote, ask about a shipment, or just say hello. We respond to every enquiry within one business hour (Mon–Fri 08:00–18:00 CET)." />
      <section className="wrap -mt-8 grid gap-5 sm:grid-cols-3">
        {items.map(([I, t, v, h]) => (
          <div key={t} className="card flex items-center gap-4 p-6"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand/15 text-brand"><I size={18} /></span>
            <div><h2 className="text-sm font-bold">{t}</h2>{h ? <a href={h} className="text-sm text-slate-500 hover:text-brand">{v}</a> : <p className="text-sm text-slate-500">{v}</p>}</div></div>))}
      </section>
      <section className="wrap grid gap-8 py-16 lg:grid-cols-2">
        <div className="card p-8"><h2 className="text-2xl font-extrabold">Send Us a Message</h2><p className="mb-6 mt-2 text-sm text-slate-500">Fill in the form and our team will get back to you within one business hour.</p><ContactForm /></div>
        <FindUs layout="stack" locations={company.locations} phone={company.phone} phoneHref={telHref(company.phone)} email={company.email} />
      </section>
    </main>
  );
}
