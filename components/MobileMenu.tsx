'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Briefcase, ChevronRight, CircleHelp, Home, Images, Info, Mail, Menu, Newspaper, PackageSearch, Phone, Ship, X } from 'lucide-react';

const icons: Record<string, React.ElementType> = { '/': Home, '/services': Ship, '/track': PackageSearch, '/about': Info, '/contact': Mail, '/news': Newspaper, '/careers': Briefcase, '/gallery': Images, '/faq': CircleHelp };

export default function MobileMenu({ nav, phone }: { nav: string[][]; phone: string }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => { // lock page scroll while open, close on Escape
    document.body.style.overflow = open ? 'hidden' : '';
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', esc);
    return () => { document.body.style.overflow = ''; removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <div className="lg:hidden">
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} className="grid h-11 w-11 place-items-center rounded-lg text-white active:bg-white/10">
        {open ? <X /> : <Menu />}
      </button>
      {open && (
        <div className="fixed inset-x-0 bottom-0 top-16 z-40 flex flex-col bg-navy text-white" role="dialog" aria-label="Menu">
          <nav className="flex-1 overflow-y-auto px-4 pb-4 pt-3">
            {nav.map(([l, h]) => {
              const I = icons[h] ?? Home, active = h === '/' ? path === '/' : path.startsWith(h);
              return (
                <Link key={h} href={h} onClick={() => setOpen(false)} aria-current={active ? 'page' : undefined}
                  className={`mb-1.5 flex items-center gap-3 rounded-xl px-4 py-3.5 text-base font-semibold ${active ? 'bg-brand text-navy' : 'bg-white/5 active:bg-white/10'}`}>
                  <I size={20} className={active ? '' : 'text-brand'} /><span className="flex-1">{l}</span><ChevronRight size={18} className="opacity-50" />
                </Link>
              );
            })}
          </nav>
          <div className="grid grid-cols-2 gap-3 border-t border-white/10 p-4">
            <a href={`tel:${phone.replace(/[^+\d]/g, '')}`} className="flex h-12 items-center justify-center gap-2 rounded-xl border border-white/20 text-sm font-semibold"><Phone size={16} />Call us</a>
            <Link href="/track" onClick={() => setOpen(false)} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-brand text-sm font-bold text-navy"><PackageSearch size={16} />Track</Link>
          </div>
        </div>
      )}
    </div>
  );
}
