import { Package, Search, Headphones, ArrowRight } from 'lucide-react';
import { getCompany, telHref } from '@/lib/site';

// Plain GET form: works without JS, hands off to /track
export default async function TrackBox() {
  const company = await getCompany();
  return (
    <form action="/track" className="relative z-10 grid gap-5 rounded-2xl bg-navy p-6 text-white shadow-xl2 md:grid-cols-[1fr_auto] md:items-center md:gap-x-4 lg:grid-cols-[300px_1fr_auto] lg:gap-x-6">
      <div className="flex gap-3 md:col-span-2 lg:col-span-1">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white/10 text-brand"><Package size={18} /></span>
        <div>
          <h2 className="text-[15px] font-bold">Track Your Shipment</h2>
          <p className="mt-1 text-[12px] leading-relaxed text-white/60 md:max-w-md">Enter your tracking code to get real-time updates on your shipment.</p>
          <p className="mt-3 text-[11px] leading-relaxed text-white/60"><Headphones size={12} className="mr-1 inline align-[-2px] text-brand" />Need help? Contact us at <a href={telHref(company.phone)} className="whitespace-nowrap font-semibold text-brand">{company.phone}</a></p>
        </div>
      </div>
      <div className="relative">
        <input name="tracking_number" required placeholder="Enter Tracking Number" aria-label="Tracking number" className="h-12 w-full rounded-xl bg-white px-4 pr-10 text-sm text-ink shadow-inner outline-none focus:ring-2 focus:ring-brand" />
        <Search size={16} className="absolute right-4 top-4 text-slate-400" />
      </div>
      <button className="btn btn-brand h-12 justify-center">Track Shipment <ArrowRight size={16} /></button>
    </form>
  );
}
