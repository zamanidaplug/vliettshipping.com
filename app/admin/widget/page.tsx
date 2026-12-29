import { requireAdmin } from '@/lib/auth';
import { getWidget } from '@/lib/widget';
import Msg from '@/components/admin/Msg';
import { saveWidget } from '../more-actions';

const input = 'mt-1 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-brand';

export default async function WidgetPage({ searchParams }: { searchParams: Promise<{ err?: string; saved?: string }> }) {
  await requireAdmin();
  const [w, q] = await Promise.all([getWidget(), searchParams]);
  return (
    <form action={saveWidget} className="mx-auto max-w-2xl space-y-6">
      <h1 className="font-display text-2xl font-bold">Chat widget</h1>
      <Msg err={q.err} saved={q.saved} />
      <section className="card p-6">
        <label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" name="enabled" defaultChecked={w.enabled} className="h-5 w-5 accent-[#f4a900]" />Show the widget on the website</label>
        <p className="mt-1 text-xs text-slate-500">Untick to switch it off without losing your settings. Changes appear within about a minute.</p>
      </section>
      <section className="card space-y-4 p-6">
        <h2 className="font-display text-lg font-bold">Type</h2>
        <label className="flex items-start gap-3 text-sm"><input type="radio" name="type" value="whatsapp" defaultChecked={w.type === 'whatsapp'} className="mt-1 accent-[#f4a900]" /><span><b>WhatsApp button</b><br /><span className="text-slate-500">A floating button that opens a WhatsApp chat with you.</span></span></label>
        <label className="flex items-start gap-3 text-sm"><input type="radio" name="type" value="embed" defaultChecked={w.type === 'embed'} className="mt-1 accent-[#f4a900]" /><span><b>Live chat embed code</b><br /><span className="text-slate-500">Paste the snippet from Tawk.to, Crisp, Tidio, etc.</span></span></label>
      </section>
      <section className="card space-y-4 p-6">
        <h2 className="font-display text-lg font-bold">WhatsApp</h2>
        <label className="block text-sm font-semibold">Number (with country code, digits only)<input name="wa_number" defaultValue={w.whatsapp.number} placeholder="31612345678" inputMode="numeric" className={input} /></label>
        <label className="block text-sm font-semibold">Pre-filled message<input name="wa_message" defaultValue={w.whatsapp.message} className={input} /></label>
        <div><p className="text-sm font-semibold">Button position</p><div className="mt-2 flex gap-6 text-sm">
          <label className="flex items-center gap-2"><input type="radio" name="position" value="left" defaultChecked={w.position === 'left'} className="accent-[#f4a900]" />Left</label>
          <label className="flex items-center gap-2"><input type="radio" name="position" value="right" defaultChecked={w.position === 'right'} className="accent-[#f4a900]" />Right</label></div></div>
      </section>
      <section className="card p-6">
        <h2 className="mb-3 font-display text-lg font-bold">Embed code</h2>
        <textarea name="embed" defaultValue={w.embed} rows={8} spellCheck={false} placeholder="<script> ... </script>" className="w-full rounded-lg border border-slate-200 p-3 font-mono text-xs outline-none focus:ring-2 focus:ring-brand" />
        <p className="mt-2 text-xs text-slate-500">The provider controls where its own chat bubble appears (choose left or right in their dashboard). Only paste code from a provider you trust: it runs on every page of your site.</p>
      </section>
      <button className="btn btn-brand">Save widget settings</button>
    </form>
  );
}
