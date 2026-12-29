import { requireAdmin } from '@/lib/auth';
import Msg from '@/components/admin/Msg';
import { updateAccount } from '../actions';

const input = 'mt-1 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:ring-2 focus:ring-brand';

export default async function Settings({ searchParams }: { searchParams: Promise<{ err?: string; saved?: string }> }) {
  const a = await requireAdmin();
  const q = await searchParams;
  return (
    <form action={updateAccount} className="card mx-auto max-w-md space-y-4 p-6">
      <h1 className="font-display text-2xl font-bold">Admin account</h1>
      <Msg err={q.err} saved={q.saved} />
      <label className="block text-sm font-semibold">Email<input name="email" type="email" required defaultValue={a.email} className={input} /></label>
      <label className="block text-sm font-semibold">New password <span className="font-normal text-slate-500">(leave blank to keep)</span><input name="password" type="password" autoComplete="new-password" minLength={10} className={input} /></label>
      <label className="block text-sm font-semibold">Current password (required to save)<input name="current" type="password" required autoComplete="current-password" className={input} /></label>
      <button className="btn btn-brand">Save</button>
    </form>
  );
}
