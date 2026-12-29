import { redirect } from 'next/navigation';
import { getAdmin } from '@/lib/auth';
import Msg from '@/components/admin/Msg';
import { login } from '../actions';

const input = 'mt-1 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:ring-2 focus:ring-brand';

export default async function Login({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  if (await getAdmin()) redirect('/admin');
  const { err } = await searchParams;
  return (
    <form action={login} className="card mx-auto max-w-sm space-y-4 p-6">
      <h1 className="font-display text-2xl font-bold">Admin login</h1>
      <Msg err={err} />
      <label className="block text-sm font-semibold">Email<input name="email" type="email" required autoComplete="username" className={input} /></label>
      <label className="block text-sm font-semibold">Password<input name="password" type="password" required autoComplete="current-password" className={input} /></label>
      <button className="btn btn-brand w-full justify-center">Log in</button>
    </form>
  );
}
