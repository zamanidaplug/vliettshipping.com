import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { fmtDate, listShipments } from '@/lib/shipments';
import Msg from '@/components/admin/Msg';

export default async function Admin({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  await requireAdmin();
  const [list, { err }] = await Promise.all([listShipments(), searchParams]);
  return (
    <>
      <div className="mb-6 flex items-center justify-between"><h1 className="font-display text-2xl font-bold">Shipments ({list.length})</h1><Link href="/admin/new" className="btn btn-brand">New shipment</Link></div>
      <Msg err={err} />
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500"><tr>{['Tracking no.', 'Receiver', 'Route', 'Status', 'Date', 'Payment'].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.code} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold"><Link href={`/admin/${s.code}`} className="text-navy underline">{s.code}</Link></td>
                <td className="px-4 py-3">{s.to.name}</td>
                <td className="px-4 py-3">{s.origin.label} → {s.dest.label}</td>
                <td className="px-4 py-3">{s.status}</td>
                <td className="px-4 py-3">{fmtDate(s.date)}</td>
                <td className="px-4 py-3">{s.payment ?? '—'}</td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">No shipments yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
