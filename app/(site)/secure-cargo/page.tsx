import Link from 'next/link';
import { ArrowRight, Boxes, Eye, FileCheck, Lock, PackageCheck, ShieldCheck } from 'lucide-react';
import FeaturePage from '@/components/FeaturePage';
import SecureArt from '@/components/features/SecureArt';

export const metadata = { title: 'Secure Your Cargo', description: 'How Vliet Shipping C.V. keeps your cargo safe: careful handling, documented custody, tracking and optional insurance.' };

export default function Page() {
  return (
    <FeaturePage
      path="/secure-cargo" eyebrow="Secure Your Cargo" title="Your cargo, protected from door to door"
      intro="Every shipment is handled, documented and tracked with care. From the moment we collect it to the signature on delivery, we know where your cargo is and who has it."
      art={<SecureArt />}
      pointsTitle="How we protect your shipment"
      points={[
        [PackageCheck, 'Careful handling', 'Our team checks packing and labelling at pickup and advises you if something needs reinforcing before it travels.'],
        [Eye, 'Tracked every step', 'Each checkpoint is logged and shown on your tracking page, so you can see exactly where the shipment is.'],
        [FileCheck, 'Proper paperwork', 'A waybill and shipping label travel with the cargo, so it is always identified and accounted for.'],
      ]}
      stepsTitle="The journey of a secure shipment"
      steps={[
        ['Inspected at pickup', 'We check the goods, packing and labels when we collect them.'],
        ['Sealed and labelled', 'Your shipment gets a unique tracking number, a barcode and a QR code.'],
        ['Logged at checkpoints', 'Every handover is recorded and visible to you online.'],
        ['Insurance available', 'Add cargo insurance for the value of your goods if you want extra peace of mind.'],
        ['Delivered and confirmed', 'The receiver signs for the goods in good order.'],
      ]}
      extra={
        <section className="wrap py-16">
          <div className="grid items-center gap-8 rounded-3xl bg-navy p-8 text-white md:grid-cols-[1fr_auto] md:p-12">
            <div>
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand/15 text-brand"><ShieldCheck size={22} /></span>
              <h2 className="mt-4 text-2xl font-extrabold">Want extra protection for valuable goods?</h2>
              <p className="mt-2 max-w-xl text-sm text-white/65">Cargo insurance covers loss, damage and theft in transit according to your policy. Read what it covers, how to arrange it and how claims work.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/cargo-insurance" className="btn btn-brand">Cargo Insurance <ArrowRight size={16} /></Link>
              <Link href="/track" className="btn border border-white/20 text-white hover:bg-white/10">Track Shipment</Link>
            </div>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-3 text-sm text-slate-600">
            {[[Lock, 'Your data stays private: tracking pages show only what the receiver needs.'], [Boxes, 'Packing advice for fragile, heavy and high-value items.'], [FileCheck, 'Customs paperwork prepared with you — see our Customs Information page.']].map(([I, t]) => { const Icon = I as typeof Lock; return <p key={t as string} className="flex gap-3"><Icon size={18} className="mt-0.5 shrink-0 text-brand" />{t as string}</p>; })}
          </div>
        </section>
      }
    />
  );
}
