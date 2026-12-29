import Link from 'next/link';
import { ChevronRight, Plus } from 'lucide-react';
import { requireAdmin } from '@/lib/auth';
import { fmtDate, listShipments, short } from '@/lib/shipments';
import Msg from '@/components/admin/Msg';
import DeleteButton from '@/components/admin/DeleteButton';
import CopyCode from '@/components/CopyCode';
import BulkBar from '@/components/admin/BulkBar';
import { deleteShipment } from './actions';
import { bulkDelete, bulkStatus } from './more-actions';

export default async function Admin({ searchParams }: { searchParams: Promise<{ err?: string; ok?: string }> }) {
  await requireAdmin();
  const [list, { err, ok }] = await Promise.all([listShipments(), searchParams]);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h1 className="font-display text-2xl font-bold">Shipments ({list.length})</h1><div className="flex flex-wrap gap-2"><Link href="/admin/import" className="btn btn-dark">Import / Export CSV</Link><Link href="/admin/new" className="btn btn-brand"><Plus size={16} />New shipment</Link></div></div>
      <Msg err={err} />
      {ok && <p role="status" className="mb-5 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{ok}</p>}
      {list.length > 0 && <BulkBar setStatus={bulkStatus} remove={bulkDelete} />}

      {/* phones: each card opens the full shipment page */}
      <ul className="space-y-3 md:hidden">
        {list.map((s) => (
          <li key={s.code} className="card flex items-stretch overflow-hidden"><label className="grid place-items-center border-r border-slate-100 px-3"><input type="checkbox" name="codes" value={s.code} form="bulk" aria-label={`Select ${s.code}`} className="h-4 w-4 accent-[#f4a900]" /></label>
            <Link href={`/admin/${s.code}`} className="flex min-w-0 flex-1 items-center gap-3 p-4 active:bg-slate-50">
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{s.code}</p>
                <p className="truncate text-sm text-slate-600">{s.to.name}</p>
                <p className="truncate text-xs text-slate-500">{short(s.origin)} → {short(s.dest)}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs"><span className="rounded-full bg-brand/15 px-2 py-0.5 font-bold">{s.status}</span><span className="text-slate-500">{fmtDate(s.date)}</span></div>
              </div>
              <ChevronRight className="shrink-0 text-slate-400" />
            </Link>
            <div className="flex flex-col items-center justify-center gap-1 border-l border-slate-100 px-2"><CopyCode code={s.code} iconOnly /><DeleteButton action={deleteShipment} code={s.code} className="px-2 py-1 text-xs">Delete</DeleteButton></div>
          </li>
        ))}
        {!list.length && <li className="card p-8 text-center text-sm text-slate-500">No shipments yet.</li>}
      </ul>

      <div className="card hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500"><tr>{['', 'Tracking no.', 'Receiver', 'Route', 'Status', 'Date', 'Payment', ''].map((h, i) => <th key={i} className="px-4 py-3">{h}</th>)}</tr></thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.code} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                <td className="py-3 pl-4"><input type="checkbox" name="codes" value={s.code} form="bulk" aria-label={`Select ${s.code}`} className="h-4 w-4 accent-[#f4a900]" /></td>
                <td className="px-4 py-3 font-semibold"><span className="inline-flex items-center gap-1"><Link href={`/admin/${s.code}`} className="text-navy underline">{s.code}</Link><CopyCode code={s.code} iconOnly /></span></td>
                <td className="px-4 py-3">{s.to.name}</td>
                <td className="px-4 py-3">{short(s.origin)} → {short(s.dest)}</td>
                <td className="px-4 py-3">{s.status}</td>
                <td className="px-4 py-3">{fmtDate(s.date)}</td>
                <td className="px-4 py-3">{s.payment ?? '—'}</td>
                <td className="px-4 py-3 text-right"><DeleteButton action={deleteShipment} code={s.code} className="text-xs underline">Delete</DeleteButton></td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={8} className="px-4 py-8 text-center text-slate-500">No shipments yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
