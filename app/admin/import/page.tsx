import { requireAdmin } from '@/lib/auth';
import { COLS } from '@/lib/csv';
import Msg from '@/components/admin/Msg';
import { importCsv } from '../more-actions';

export default async function Import({ searchParams }: { searchParams: Promise<{ err?: string; done?: string; problems?: string }> }) {
  await requireAdmin();
  const q = await searchParams;
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="font-display text-2xl font-bold">Import / export shipments</h1>
      <Msg err={q.err} />
      {q.done && <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">Imported {q.done} shipment(s).{q.problems ? <span className="mt-1 block text-red-700">Skipped: {q.problems}</span> : null}</p>}
      <section className="card p-6">
        <h2 className="mb-2 font-display text-lg font-bold">Export</h2>
        <p className="mb-4 text-sm text-slate-500">Download every shipment as a spreadsheet-friendly CSV.</p>
        <a href="/admin/export" className="btn btn-dark">Download CSV</a>
      </section>
      <section className="card p-6">
        <h2 className="mb-2 font-display text-lg font-bold">Import</h2>
        <p className="mb-4 text-sm text-slate-500">Up to 100 rows. A row with an existing <b>code</b> updates that shipment (checkpoints are kept); any other row creates a new shipment with a new tracking code. Origin and destination can be any address or place; the map pin is found automatically (about a second per new place).</p>
        <a href="/admin/export?template=1" className="mb-4 inline-block text-sm font-semibold underline">Download the CSV template</a>
        <form action={importCsv} className="flex flex-wrap items-center gap-3">
          <input type="file" name="file" accept=".csv,text/csv" required className="text-sm" />
          <button className="btn btn-brand">Import</button>
        </form>
        <p className="mt-4 text-xs text-slate-500">Columns: {COLS.join(', ')}</p>
      </section>
    </div>
  );
}
