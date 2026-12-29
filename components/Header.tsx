import Link from 'next/link';
import { Phone, Globe } from 'lucide-react';
import Logo from './Logo';
import MobileMenu from './MobileMenu';
import { getCompany, telHref } from '@/lib/site';

const nav = [['Home', '/'], ['Services', '/services'], ['Track Shipment', '/track'], ['About Us', '/about'], ['Contact Us', '/contact'], ['News', '/news'], ['Careers', '/careers'], ['Gallery', '/gallery'], ['FAQ', '/faq']];

export default async function Header() {
  const company = await getCompany();
  return (
    <header className="sticky top-0 z-50 bg-navy shadow-lg">
      <div className="wrap relative flex h-16 items-center justify-between">
        <Link href="/" aria-label="Home"><Logo /></Link>
        <nav className="hidden items-center gap-8 text-[13px] font-medium text-white/80 lg:flex">
          {nav.slice(0, 5).map(([l, h]) => <Link key={h} href={h} className="py-5 hover:text-brand">{l}</Link>)}
          <div className="group relative">
            <button className="py-5 hover:text-brand">More</button>
            <div className="absolute right-0 top-14 hidden w-40 rounded-lg bg-navy-2 p-2 shadow-xl group-focus-within:block group-hover:block">
              {nav.slice(5).map(([l, h]) => <Link key={h} href={h} className="block rounded px-3 py-2 hover:bg-white/10">{l}</Link>)}
            </div>
          </div>
        </nav>
        <div className="hidden items-center gap-5 text-[13px] text-white/80 lg:flex">
          <a href={telHref(company.phone)} className="flex items-center gap-2 hover:text-brand"><Phone size={14} />{company.phone}</a>
          <span className="flex items-center gap-1"><Globe size={14} />EN</span>
        </div>
        <MobileMenu nav={nav} phone={company.phone} />
      </div>
    </header>
  );
}
