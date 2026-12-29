'use client';
import { STATUSES } from '@/lib/statuses';

type Action = (f: FormData) => void | Promise<void>;

// Form id="bulk": row checkboxes elsewhere on the page join it through their form="bulk" attribute.
export default function BulkBar({ setStatus, remove }: { setStatus: Action; remove: Action }) {
  const toggleAll = (on: boolean) => document.querySelectorAll<HTMLInputElement>('input[name="codes"]').forEach((c) => (c.checked = on));
  return (
    <form id="bulk" className="card mb-4 flex flex-wrap items-center gap-3 p-3 text-sm">
      <label className="flex items-center gap-2 font-semibold"><input type="checkbox" onChange={(e) => toggleAll(e.target.checked)} className="h-4 w-4 accent-[#f4a900]" />Select all</label>
      <select name="status" defaultValue="" className="h-10 rounded-lg border border-slate-200 bg-white px-2">
        <option value="" disabled>Set status…</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
      </select>
      <button formAction={setStatus} className="btn btn-dark h-10">Apply to selected</button>
      <button formAction={remove} onClick={(e) => { const n = document.querySelectorAll('input[name="codes"]:checked').length; if (n && !confirm(`Delete ${n} selected shipment(s) permanently? This cannot be undone.`)) e.preventDefault(); }} className="h-10 rounded-lg border border-red-200 px-4 font-semibold text-red-600">Delete selected</button>
    </form>
  );
}
