import { saveShipment } from '@/app/admin/actions';
import { STATUSES, type Shipment } from '@/lib/shipments';
import PlaceField from './PlaceField';

const input = 'h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-brand';
const F = ({ label, name, v, type = 'text', req, ph, list }: { label: string; name: string; v?: string | number; type?: string; req?: boolean; ph?: string; list?: string }) => (
  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">{label}{!req && <span className="ml-1 font-normal normal-case tracking-normal text-slate-400">(optional)</span>}
    <input name={name} type={type} defaultValue={v} required={req} placeholder={ph} list={list} maxLength={300} className={`${input} mt-1 text-navy normal-case tracking-normal font-normal`} />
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
      <Sec title="Sender">
        <F label="Name" name="fromName" v={s?.from.name} req />
        <F label="Email" name="fromEmail" type="email" v={s?.from.email} req />
        <F label="Phone" name="fromPhone" type="tel" v={s?.from.phone} />
        <span className="hidden sm:block" />
        <PlaceField name="origin" title="Sender location (origin)" placeholder="Street, city, country: any address or place" value={s?.origin} />
      </Sec>
      <Sec title="Receiver">
        <F label="Name" name="toName" v={s?.to.name} req />
        <F label="Phone" name="toPhone" type="tel" v={s?.to.phone} req />
        <F label="Email" name="toEmail" type="email" v={s?.to.email} req />
        <span className="hidden sm:block" />
        <PlaceField name="dest" title="Delivery address (destination)" placeholder="Street, city, country: any address or place" value={s?.dest} />
      </Sec>
      <Sec title="Shipment">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Mode
          <select name="mode" defaultValue={s?.mode} className={`${input} mt-1 text-navy normal-case tracking-normal font-normal`}>{(['AIR', 'SEA', 'ROAD'] as const).map((o) => <option key={o}>{o}</option>)}</select>
        </label>
        <S label="Status" name="status" v={s?.status} opts={STATUSES} />
        <F label="Package type" name="pkg" v={s?.pkg} ph="Parcel, Document, Pallet…" list="pkgs" />
        <datalist id="pkgs">{['Parcel', 'Document', 'Box', 'Envelope', 'Pallet', 'Container'].map((o) => <option key={o} value={o} />)}</datalist>
        <F label="Quantity" name="qty" type="number" v={s?.qty} ph="1" />
        <F label="Weight" name="weight" v={s?.weight} ph="2 kg" />
        <F label="Contents" name="contents" v={s?.contents} ph="What is inside" />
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
