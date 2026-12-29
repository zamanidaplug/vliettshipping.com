'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';

export default function MobileMenu({ nav }: { nav: string[][] }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  return (
    <div className="lg:hidden">
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} className="grid h-11 w-11 place-items-center text-white">
        {open ? <X /> : <Menu />}
      </button>
      {open && (
        <div className="absolute inset-x-0 top-16 bg-navy-2 p-4 text-white shadow-xl">
          {nav.map(([l, h]) => <Link key={h} href={h} onClick={() => setOpen(false)} className="block px-3 py-3 text-sm hover:text-brand">{l}</Link>)}
        </div>
      )}
    </div>
  );
}
