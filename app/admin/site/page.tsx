import { requireAdmin } from '@/lib/auth';
import { getCompany } from '@/lib/site';
import Msg from '@/components/admin/Msg';
import { saveSite } from '../more-actions';

export default async function SitePage({ searchParams }: { searchParams: Promise<{ err?: string; saved?: string }> }) {
  await requireAdmin();
  const [c, q] = await Promise.all([getCompany(), searchParams]);
  return (
    <form action={saveSite} className="card mx-auto max-w-lg space-y-4 p-6">
      <h1 className="font-display text-2xl font-bold">Contact details</h1>
      <Msg err={q.err} saved={q.saved} />
      <label className="block text-sm font-semibold">Phone number
        <input name="phone" defaultValue={c.phone} required placeholder="+31 97 010 2111" className="mt-1 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:ring-2 focus:ring-brand" />
      </label>
      <p className="text-xs text-slate-500">Shown in the website header, footer, contact page, tracking pages and on printed labels and waybills. The change is live straight away.</p>
      <button className="btn btn-brand">Save</button>
    </form>
  );
}
