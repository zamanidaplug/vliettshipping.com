import Link from 'next/link';
import { getAdmin } from '@/lib/auth';
import { logout } from './actions';

export const metadata = { title: 'Admin', robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const a = await getAdmin();
  return (
    <div className="min-h-[70vh]">
      {a && (
        <div className="border-b border-slate-200 bg-white">
          <div className="wrap flex flex-wrap items-center gap-x-6 gap-y-2 py-3 text-sm">
            <Link href="/admin" className="font-bold">Shipments</Link>
            <Link href="/admin/new" className="text-slate-600 hover:text-navy">New shipment</Link>
            <Link href="/admin/settings" className="text-slate-600 hover:text-navy">Account</Link>
            <span className="ml-auto text-xs text-slate-500">{a.email}</span>
            <form action={logout}><button className="text-xs font-semibold text-slate-600 underline">Log out</button></form>
          </div>
        </div>
      )}
      <div className="wrap py-10">{children}</div>
    </div>
  );
}
