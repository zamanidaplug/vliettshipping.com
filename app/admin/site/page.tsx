import { Star } from 'lucide-react';
import { requireAdmin } from '@/lib/auth';
import { getCompany } from '@/lib/site';
import Msg from '@/components/admin/Msg';
import OfficeMap from '@/components/OfficeMap';
import PlaceField from '@/components/admin/PlaceField';
import { addLocation, deleteLocation, saveSite, setMainLocation, updateLocation } from '../more-actions';

const input = 'mt-1 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal outline-none focus:ring-2 focus:ring-brand';

export default async function SitePage({ searchParams }: { searchParams: Promise<{ err?: string; saved?: string }> }) {
  await requireAdmin();
  const [c, q] = await Promise.all([getCompany(), searchParams]);
  const many = c.locations.length > 1;
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="font-display text-2xl font-bold">Contact details &amp; locations</h1>
      {q.err ? <Msg err={q.err} /> : q.saved && <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{q.saved === '1' ? 'Saved.' : q.saved}</p>}

      <form action={saveSite} className="card space-y-4 p-6">
        <h2 className="font-display text-lg font-bold">Phone number</h2>
        <label className="block text-sm font-semibold">Company phone<input name="phone" type="tel" defaultValue={c.phone} required placeholder="+1 (509) 299-8735" className={input} /></label>
        <p className="text-xs text-slate-500">Shown in the website header, mobile menu, footer, tracking pages, home page, Contact page and on printed waybills and labels. Any format works.</p>
        <button className="btn btn-brand">Save phone</button>
      </form>

      <section className="card space-y-4 p-6">
        <div>
          <h2 className="font-display text-lg font-bold">Office locations</h2>
          <p className="mt-1 text-sm text-slate-500">Add every office or branch. Exactly one is the <b>main branch</b>; use <b>Make main branch</b> to switch it.</p>
        </div>
        <div className="rounded-lg bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
          <p className="font-semibold text-navy">Where each location appears</p>
          <ul className="mt-2 list-disc space-y-1 pl-4">
            <li><b>Main branch</b>: footer “Contact Us” address (every page) · home page “Company Information” address and the “Find Us” map shown first · Contact page “Visit Us” card and map shown first · the head-office address printed on waybills.</li>
            <li><b>Other locations</b>: footer, under the main address, as “name: address” · home page “Find Us” and the Contact page map, as buttons under the map. A visitor taps one and the map moves to it, with its own “Get directions” link.</li>
            <li>Nothing else changes: the header, mobile menu and tracking pages show only the phone number.</li>
          </ul>
        </div>

        <ul className="space-y-3">
          {c.locations.map((l) => (
            <li key={l.id} className="rounded-xl border border-slate-200">
              <details>
                <summary className="flex cursor-pointer items-start justify-between gap-3 p-4">
                  <span className="min-w-0"><span className="font-semibold">{l.name}</span><span className="block truncate text-sm text-slate-500">{l.address}</span></span>
                  {l.main && <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand/15 px-2.5 py-1 text-xs font-bold text-brand"><Star size={12} />Main branch</span>}
                </summary>
                <div className="space-y-4 border-t border-slate-100 p-4">
                  <form action={updateLocation} className="grid gap-4">
                    <input type="hidden" name="id" value={l.id} />
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Name<input name="name" defaultValue={l.name} required maxLength={60} className={input} /></label>
                    <PlaceField name="loc" title="Address" placeholder="Street, city, country" value={{ label: l.address, lat: l.lat, lng: l.lng }} />
                    <button className="btn btn-brand justify-self-start">Save location</button>
                  </form>
                  {!l.main && (
                    <div className="flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4">
                      <form action={setMainLocation}><input type="hidden" name="id" value={l.id} /><button className="btn btn-ghost">Make main branch</button></form>
                      <form action={deleteLocation}><input type="hidden" name="id" value={l.id} /><button className="text-sm font-semibold text-red-600">Delete location</button></form>
                    </div>
                  )}
                </div>
              </details>
            </li>
          ))}
        </ul>

        <details className="rounded-xl border border-dashed border-slate-300" open={!many}>
          <summary className="cursor-pointer p-4 font-semibold">+ Add a location</summary>
          <form action={addLocation} className="grid gap-4 border-t border-slate-100 p-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Name<input name="name" required maxLength={60} placeholder="Lagos Branch" className={input} /></label>
            <PlaceField name="loc" title="Address" placeholder="Street, city, country" />
            <button className="btn btn-brand justify-self-start">Add location</button>
          </form>
        </details>
      </section>

      <section className="card overflow-hidden"><p className="px-6 pt-5 text-sm font-semibold">Main branch on the map: {c.locations[0].name}</p><div className="p-3"><OfficeMap lat={c.lat} lng={c.lng} address={c.address} className="h-72 rounded-lg" /></div></section>
    </div>
  );
}
