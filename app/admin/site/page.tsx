import { requireAdmin } from '@/lib/auth';
import { getCompany } from '@/lib/site';
import Msg from '@/components/admin/Msg';
import OfficeMap from '@/components/OfficeMap';
import { saveSite } from '../more-actions';

const input = 'mt-1 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal outline-none focus:ring-2 focus:ring-brand';

export default async function SitePage({ searchParams }: { searchParams: Promise<{ err?: string; saved?: string }> }) {
  await requireAdmin();
  const [c, q] = await Promise.all([getCompany(), searchParams]);
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <form action={saveSite} className="card space-y-4 p-6">
        <h1 className="font-display text-2xl font-bold">Contact details &amp; location</h1>
        <Msg err={q.err} saved={q.saved} />
        <label className="block text-sm font-semibold">Phone number<input name="phone" type="tel" defaultValue={c.phone} required placeholder="+1 (509) 299-8735" className={input} /></label>
        <label className="block text-sm font-semibold">Office address<input name="address" defaultValue={c.address} required placeholder="Street 1, 1234 AB City, Country" className={input} /></label>
        <input type="hidden" name="prev_address" value={c.address} />
        <details className="text-sm">
          <summary className="cursor-pointer font-semibold">Map pin (advanced)</summary>
          <p className="mt-2 text-xs text-slate-500">The pin is found automatically when you change the address. If it lands in the wrong spot, correct the coordinates here and save without changing the address.</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <label className="block font-semibold">Latitude<input name="lat" type="number" step="any" defaultValue={c.lat} className={input} /></label>
            <label className="block font-semibold">Longitude<input name="lng" type="number" step="any" defaultValue={c.lng} className={input} /></label>
          </div>
        </details>
        <p className="text-xs text-slate-500">Shown on the website (header, footer, home page “Find Us” map and the Contact page) and on printed waybills. Changes are live straight away.</p>
        <button className="btn btn-brand">Save</button>
      </form>
      <section className="card overflow-hidden"><p className="px-6 pt-5 text-sm font-semibold">Map preview</p><div className="p-3"><OfficeMap lat={c.lat} lng={c.lng} address={c.address} className="h-72 rounded-lg" /></div></section>
    </div>
  );
}
