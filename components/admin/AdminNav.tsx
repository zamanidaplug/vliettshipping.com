'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Phone, Inbox, LogOut, Menu, MessageCircle, Plus, Settings, Package, X } from 'lucide-react';

export default function AdminNav({ email, logout, unread = 0 }: { email: string; logout: () => void | Promise<void>; unread?: number }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const items = [['/admin', 'Shipments', Package], ['/admin/new', 'New shipment', Plus], ['/admin/inbox', unread ? `Inbox (${unread})` : 'Inbox', Inbox], ['/admin/widget', 'Chat widget', MessageCircle], ['/admin/site', 'Contact details', Phone], ['/admin/settings', 'Account', Settings]] as const;
  const cls = (h: string) => `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${path === h ? 'bg-brand text-navy' : 'text-white/80 hover:bg-white/10'}`;
  return (
    <header className="sticky top-0 z-50 bg-navy text-white shadow">
      <div className="wrap flex h-14 items-center gap-4">
        <Link href="/admin" className="font-display text-sm font-extrabold tracking-wide">VLIET <span className="text-brand">ADMIN</span></Link>
        <nav className="ml-4 hidden items-center gap-1 md:flex">{items.map(([h, l, I]) => <Link key={h} href={h} className={cls(h)}><I size={15} />{l}</Link>)}</nav>
        <span className="ml-auto hidden text-xs text-white/60 xl:block">{email}</span>
        <form action={logout} className="hidden md:block"><button className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-white/80 hover:bg-white/10"><LogOut size={15} />Log out</button></form>
        <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} className="ml-auto grid h-11 w-11 place-items-center rounded-lg active:bg-white/10 md:hidden">{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <div className="border-t border-white/10 px-4 pb-4 pt-2 md:hidden">
          {items.map(([h, l, I]) => <Link key={h} href={h} onClick={() => setOpen(false)} className={`${cls(h)} py-3 text-base`}><I size={18} />{l}</Link>)}
          <form action={logout}><button className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-3 text-base font-semibold text-white/80"><LogOut size={18} />Log out</button></form>
          <p className="mt-3 px-3 text-xs text-white/50">{email}</p>
        </div>
      )}
    </header>
  );
}
