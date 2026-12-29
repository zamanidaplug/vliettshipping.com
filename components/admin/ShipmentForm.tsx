import { saveShipment } from '@/app/admin/actions';
import { STATUSES, toISODate, type Shipment } from '@/lib/shipments';

const input = 'h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-brand';
const F = ({ label, name, v, type = 'text', req, ph }: { label: string; name: string; v?: string | number; type?: string; req?: boolean; ph?: string }) => (
  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">{label}
    <input name={name} type={type} defaultValue={v} required={req} placeholder={ph} step="any" className={`${input} mt-1 text-navy normal-case tracking-normal font-normal`} />
  </label>
);
const S = ({ label, name, v, opts }: { label: string; name: string; v?: string; opts: string[] }) => (
  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">{label}
    <select name={name} defaultValue={v} className={`${input} mt-1 text-navy normal-case tracking-normal font-normal`}>{opts.map((o) => <option key={o}>{o}</option>)}</select>
  </label>
);
const Sec = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <fieldset className="card p-6"><legend className="sr-only">{title}</legend><h2 className="mb-4 font-display text-lg font-bold">{title}</h2><div className="grid gap-4 sm:grid-cols-2">{children}</div></fieldset>
);

export default function ShipmentForm({ s }: { s?: Shipment }) {
  return (
    <form action={saveShipment} className="space-y-6">
      <input type="hidden" name="orig" defaultValue={s?.code} />
      <Sec title="Shipment">
        <S label="Mode" name="mode" v={s?.mode} opts={['AIR', 'SEA', 'ROAD']} />
        <F label="Ship date" name="date" type="date" v={toISODate(s?.date) || new Date().toISOString().slice(0, 10)} req />
        <S label="Status" name="status" v={s?.status} opts={STATUSES} />
        <F label="Estimated delivery" name="eta" type="date" v={toISODate(s?.eta)} />
        <F label="Pieces" name="pieces" type="number" v={s?.pieces ?? 1} req />
        <F label="Weight" name="weight" v={s?.weight} ph="2 kg" req />
        <F label="Package type" name="pkg" v={s?.pkg ?? 'Parcel'} req />
        <F label="Reference" name="reference" v={s?.reference} />
        <div className="sm:col-span-2"><F label="Contents" name="contents" v={s?.contents} req /></div>
      </Sec>
      <Sec title="Origin (shipper)">
        <F label="Country" name="originCountry" v={s?.origin.country} req />
        <F label="State / region" name="originRegion" v={s?.origin.region} req />
        <F label="City / place (used on the map)" name="originLabel" v={s?.origin.label} req />
        <span />
        <F label="Latitude (blank = auto-find)" name="originLat" type="number" v={s?.origin.lat} />
        <F label="Longitude (blank = auto-find)" name="originLng" type="number" v={s?.origin.lng} />
        <F label="Sender name" name="fromName" v={s?.from.name} req />
        <F label="Sender address" name="fromAddress" v={s?.from.address} req />
      </Sec>
      <Sec title="Destination (receiver)">
        <F label="Country" name="destCountry" v={s?.dest.country} req />
        <F label="State / region" name="destRegion" v={s?.dest.region} req />
        <F label="City / place (used on the map)" name="destLabel" v={s?.dest.label} req />
        <span />
        <F label="Latitude (blank = auto-find)" name="destLat" type="number" v={s?.dest.lat} />
        <F label="Longitude (blank = auto-find)" name="destLng" type="number" v={s?.dest.lng} />
        <F label="Receiver name" name="toName" v={s?.to.name} req />
        <F label="Receiver phone" name="toPhone" v={s?.to.phone} />
        <div className="sm:col-span-2"><F label="Street address" name="toAddress" v={s?.to.address} req /></div>
        <F label="City line on label" name="toCity" v={s?.to.city} req />
        <F label="Country line on label" name="toCountry" v={s?.to.country} req />
      </Sec>
      <Sec title="Invoice and notes (admin only, never shown to customers)">
        <F label="Amount" name="amount" v={s?.amount} ph="€250.00" />
        <S label="Payment" name="payment" v={s?.payment} opts={['Unpaid', 'Partial', 'Paid']} />
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 sm:col-span-2">Internal notes
          <textarea name="notes" defaultValue={s?.notes} rows={3} className={`${input} mt-1 h-auto py-2 text-navy normal-case tracking-normal font-normal`} />
        </label>
      </Sec>
      <button className="btn btn-brand">{s ? 'Save changes' : 'Create shipment'}</button>
    </form>
  );
}
