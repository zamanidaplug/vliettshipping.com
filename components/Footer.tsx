import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import Logo from './Logo';
import { services } from '@/lib/data';
import { getCompany, telHref } from '@/lib/site';

const head = 'mb-5 text-xs font-bold uppercase tracking-widest text-white';
const ul = 'space-y-3';
const lnk = 'text-sm text-white/60 transition hover:text-brand';

const quick = [['Home', '/'], ['Services', '/services'], ['Track Shipment', '/track'], ['About Us', '/about'], ['Gallery', '/gallery'], ['FAQ', '/faq'], ['Contact Us', '/contact']];
const support = [['Help Center', '/contact'], ['Cargo Insurance', '/cargo-insurance'], ['Customs Information', '/customs-information'], ['Terms & Conditions', '/page/terms'], ['Privacy Policy', '/page/privacy-policy'], ['Contact Support', '/contact']];

export default async function Footer() {
  const company = await getCompany();
  return (
    <footer className="bg-navy text-white">
      <div className="wrap grid grid-cols-2 gap-x-8 gap-y-12 py-16 md:grid-cols-3 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.4fr] lg:gap-x-12">
        <div className="col-span-2 max-w-sm md:col-span-3 lg:col-span-1">
          <Logo />
          <p className="mt-5 text-sm leading-relaxed text-white/60">Reliable global shipping solutions with a personal touch. We connect your business to the world.</p>
        </div>
        <div><h3 className={head}>Quick Links</h3>
          <ul className={ul}>{quick.map(([l, h]) => <li key={l}><Link href={h} className={lnk}>{l}</Link></li>)}</ul></div>
        <div><h3 className={head}>Services</h3>
          <ul className={ul}>{services.slice(0, 5).map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`} className={lnk}>{s.title}</Link></li>)}</ul></div>
        <div><h3 className={head}>Support</h3>
          <ul className={ul}>{support.map(([l, h]) => <li key={l}><Link href={h} className={lnk}>{l}</Link></li>)}</ul></div>
        <div className="col-span-2 md:col-span-3 lg:col-span-1"><h3 className={head}>Contact Us</h3>
          <ul className={ul}>
            <li><a href={telHref(company.phone)} className={`${lnk} flex items-center gap-3`}><Phone size={15} className="shrink-0 text-brand" />{company.phone}</a></li>
            <li><a href={`mailto:${company.email}`} className={`${lnk} flex items-center gap-3 break-all`}><Mail size={15} className="shrink-0 text-brand" />{company.email}</a></li>
            <li className={`${lnk} flex items-start gap-3 hover:text-white/60`}><MapPin size={15} className="mt-0.5 shrink-0 text-brand" />{company.address}</li>
            {company.locations.slice(1).map((l) => <li key={l.id} className={`${lnk} flex items-start gap-3 hover:text-white/60`}><MapPin size={15} className="mt-0.5 shrink-0 text-brand/50" /><span><b className="font-semibold text-white/80">{l.name}:</b> {l.address}</span></li>)}
          </ul></div>
      </div>
      <div className="border-t border-white/10 py-6 text-center text-xs text-white/40">
        <div className="wrap">© {new Date().getFullYear()} {company.name} All Rights Reserved. <span className="hidden sm:inline">|</span> <span className="block sm:inline">KVK: {company.kvk} · BTW: {company.vat}</span></div>
      </div>
    </footer>
  );
}
