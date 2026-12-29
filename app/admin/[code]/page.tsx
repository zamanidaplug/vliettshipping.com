import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { STATUSES, fmtDate, getShipment } from '@/lib/shipments';
import ShipmentForm from '@/components/admin/ShipmentForm';
import Msg from '@/components/admin/Msg';
import CopyCode from '@/components/CopyCode';
import DeleteButton from '@/components/admin/DeleteButton';
import { addCheckpoint, deleteCheckpoint, deleteShipment } from '../actions';

const input = 'h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-brand';

export default async function Edit({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<{ err?: string; saved?: string }> }) {
  await requireAdmin();
  const [{ code }, q] = await Promise.all([params, searchParams]);
  const s = await getShipment(code);
  if (!s) notFound();
  const cps = s.checkpoints ?? [];
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold"><CopyCode code={s.code} /></h1>
        <div className="flex gap-3 text-sm font-semibold">
          <a href={`/api/label/${s.code}`} className="underline">Label PDF (A4)</a>
          <a href={`/api/label/${s.code}?size=a6`} className="underline">Label A6 (thermal)</a>
          <a href={`/api/waybill/${s.code}`} className="underline">Waybill PDF</a>
        </div>
      </div>
      <Msg err={q.err} saved={q.saved} />

      <section className="card mb-6 p-6">
        <h2 className="mb-4 font-display text-lg font-bold">Tracking history</h2>
        <ol className="mb-6 space-y-3">
          {[...cps].map((c, i) => ({ c, i })).reverse().map(({ c, i }) => (
            <li key={i} className="flex items-start justify-between gap-4 rounded-lg bg-slate-50 p-3 text-sm">
              <div><b>{c.status}</b> · {c.location}<br /><span className="text-slate-500">{fmtDate(c.at, true)}{c.note ? ` — ${c.note}` : ''}{c.lat == null ? ' · not on map' : ''}</span></div>
              <form action={deleteCheckpoint}><input type="hidden" name="code" value={s.code} /><input type="hidden" name="i" value={i} /><button className="text-xs font-semibold text-red-600 underline">Delete</button></form>
            </li>
          ))}
          {!cps.length && <li className="text-sm text-slate-500">No checkpoints yet.</li>}
        </ol>
        <form action={addCheckpoint} className="grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="code" value={s.code} />
          <input name="at" type="datetime-local" className={input} aria-label="Date and time" />
          <select name="status" className={input} aria-label="Status" defaultValue={s.status}>{STATUSES.map((o) => <option key={o}>{o}</option>)}</select>
          <input name="location" required placeholder="Location, e.g. Rotterdam, NL" className={input} />
          <input name="note" placeholder="Note (optional)" className={input} />
          <input name="lat" type="number" step="any" placeholder="Latitude (blank = find on map)" className={input} />
          <input name="lng" type="number" step="any" placeholder="Longitude (blank = find on map)" className={input} />
          <button className="btn btn-dark sm:col-span-2">Add checkpoint (sets status)</button>
        </form>
      </section>

      <ShipmentForm s={s} />

      <div className="mt-10 border-t border-slate-200 pt-6"><DeleteButton action={deleteShipment} code={s.code} className="text-sm underline">Delete this shipment permanently</DeleteButton></div>
    </>
  );
}
