import Link from 'next/link';
import Image from 'next/image';
import VideoSection from '@/components/VideoSection';
import OfficeMap from '@/components/OfficeMap';
import { getCompany, telHref } from '@/lib/site';
import { ArrowRight, Check, Ship, Clock, FileText, Globe, Package, Play, ShieldCheck, Star, Truck, UserCheck, Users, Hash, MapPin, Receipt, Building2, HardHat } from 'lucide-react';
import TrackBox from '@/components/TrackBox';
import CtaBand from '@/components/CtaBand';
import { company, services } from '@/lib/data';

const steps = [[FileText, 'Book Your Shipment', 'Provide shipment details and get an instant quote.'], [Truck, 'We Pick Up Your Cargo', 'Our team collects your cargo from your location.'], [Ship, 'Safe & Secure Transport', 'We transport your cargo safely to its destination.'], [UserCheck, 'Customs Clearance', 'Smooth customs clearance with expert support.'], [Truck, 'Out for Delivery', 'Your cargo is out for delivery to the recipient.'], [Check, 'Delivered Safely', 'Delivered on time with complete satisfaction.']] as const;
const stats = [[Globe, '120+', 'Countries Covered'], [Users, '320+', 'Global Partners'], [Package, '50,000+', 'Shipments Annually'], [Clock, '99.2%', 'On-Time Delivery']] as const;
const reviews = [['Jan de Vries', 'Logistics Manager, Rotterdam', 'Jd', '“Vliet Shipping C.V. has been an incredible partner for our business. Their reliability and customer service are unmatched.”'], ['Maria van Dijk', 'Import Manager, Amsterdam', 'Mv', '“Fast, efficient and professional service. Our shipments always arrive on time and in perfect condition.”'], ['Thomas Jansen', 'Supply Chain Director, Utrecht', 'TJ', '“The real-time tracking system is excellent. It gives us complete visibility and peace of mind.”']];
const facts = [[Hash, 'Chamber of Commerce Number', company.kvk], [Receipt, 'Establishment Number', company.establishment], [MapPin, 'Address', 'Debussystraat 2, 3161WD Rhoon'], [Building2, 'VAT No', company.vat]] as const;

export default async function Home() {
  const co = await getCompany();
  return (
    <main>
      {/* Hero */}
      <section className="relative">
        <div className="absolute inset-0 overflow-hidden">
          <Image src="/images/hero-port.jpeg" alt="" fill priority className="object-cover object-right" />
          <div className="absolute inset-0 bg-linear-to-r from-[#eef2fb] via-[#eef2fb]/90 to-transparent md:via-[#eef2fb]/70" />
        </div>
        <div className="wrap relative pb-12 pt-16 md:pt-20">
          <p className="eyebrow">VLIET SHIPPING C.V.</p>
          <h1 className="mt-4 max-w-xl text-5xl font-extrabold leading-[1.05] text-navy md:text-[52px]">Global Shipping. Personal Commitment.</h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-slate-600">Reliable and efficient shipping solutions across the world. We deliver your cargo safely, on time, every time.</p>
          <div className="mt-6 flex flex-wrap gap-6">
            {[[ShieldCheck, 'Secure', 'Your Cargo', '/secure-cargo'], [Clock, 'Fast', 'Delivery', '/fast-delivery'], [Globe, 'Worldwide', 'Coverage', '/worldwide-coverage']].map(([I, a, b, h]) => {
              const Icon = I as typeof Globe;
              return <Link key={a as string} href={h as string} className="group flex items-center gap-2 rounded-full bg-white/85 py-1 pl-1 pr-4 text-[12px] leading-tight shadow-card backdrop-blur transition hover:-translate-y-0.5 hover:bg-white"><span className="grid h-9 w-9 place-items-center rounded-full bg-navy text-brand"><Icon size={14} /></span><span><b className="block">{a as string}</b><span className="text-slate-600">{b as string}</span></span><ArrowRight size={12} className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand" /></Link>;
            })}
          </div>
          <div className="mt-12"><TrackBox /></div>
        </div>
      </section>

      {/* Services */}
      <section className="wrap grid gap-5 py-16 sm:grid-cols-2 lg:grid-cols-6">
        {services.map((s) => (
          <Link key={s.slug} href={`/services/${s.slug}`} className="card p-3 transition hover:-translate-y-1">
            <Image src={`/images/${s.img}.jpeg`} alt={s.title} width={300} height={200} className="aspect-4/3 w-full rounded-lg object-cover" />
            <h3 className="mt-4 px-1 text-sm font-bold">{s.title}</h3>
            <p className="mt-2 px-1 text-xs leading-relaxed text-slate-500">{s.short}</p>
            <span className="mt-3 flex items-center gap-1 px-1 pb-1 text-xs font-semibold text-brand">Learn More <ArrowRight size={12} /></span>
          </Link>
        ))}
      </section>

      {/* About */}
      <section className="bg-white py-20">
        <div className="wrap grid items-center gap-12 md:grid-cols-2">
          <div>
            <p className="eyebrow">About Us</p>
            <h2 className="mt-3 text-4xl font-extrabold leading-tight">Delivering Excellence Across Every Mile</h2>
            <p className="mt-5 text-sm leading-relaxed text-slate-500">With decades of experience in global logistics, Vliet Shipping C.V. is your trusted partner for reliable and efficient shipping solutions. We combine industry expertise with innovative technology to deliver unmatched service across the world.</p>
            <ul className="mt-6 space-y-3 text-sm">
              {['Global network across 120+ countries', 'Real-time tracking and updates', 'Secure handling of valuable cargo', 'Dedicated customer support 24/7'].map((t) => (
                <li key={t} className="flex items-center gap-3"><span className="grid h-6 w-6 place-items-center rounded-full bg-brand/15 text-brand"><Check size={12} /></span>{t}</li>
              ))}
            </ul>
            <Link href="/about" className="btn btn-dark mt-8">Learn More About Us <ArrowRight size={16} /></Link>
          </div>
          <div className="relative">
            <Image src="/images/about-warehouse.jpeg" alt="Inside the Vliet Shipping warehouse" width={640} height={520} className="aspect-5/4 w-full rounded-2xl object-cover" />
            <div className="card absolute -bottom-6 left-6 flex items-center gap-3 p-4">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-navy text-brand"><Package size={18} /></span>
              <div><b className="font-display text-lg">10,000+</b><p className="text-[11px] text-slate-500">Shipments Delivered Successfully</p></div>
            </div>
          </div>
        </div>
      </section>

      {/* Network */}
      <section className="py-20">
        <div className="wrap">
          <div className="mx-auto max-w-xl text-center">
            <p className="eyebrow">Our Global Network</p>
            <h2 className="mt-3 text-4xl font-extrabold">Connecting Businesses Worldwide</h2>
            <p className="mt-4 text-sm text-slate-500">Our extensive global network ensures your cargo reaches its destination safely and on time, no matter where in the world.</p>
          </div>
          <div className="mt-12 grid items-center gap-10 md:grid-cols-2">
            <svg viewBox="0 0 400 220" className="w-full" aria-hidden>
              <defs><pattern id="dots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.6" fill="#cbd5e1" /></pattern></defs>
              <path d="M30 40h120l20 40-30 60-30 50-30-70zM190 30h110l60 30 10 60-40 40-50-20-30 50-40-50-20-40z" fill="url(#dots)" />
              <g fill="none" stroke="#f4a900" strokeDasharray="4 4"><path d="M90 85Q150 20 200 75" /><path d="M200 75Q260 60 300 70" /><path d="M200 75Q240 120 320 160" /><path d="M200 75Q190 130 150 170" /></g>
              <g fill="#f4a900">{[[90, 85], [200, 75], [300, 70], [320, 160], [150, 170]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4" />)}</g>
            </svg>
            <div className="grid grid-cols-2 gap-4">
              {stats.map(([I, n, l]) => (
                <div key={l} className="card flex items-center gap-3 p-5">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand/15 text-brand"><I size={16} /></span>
                  <div><b className="font-display text-xl">{n}</b><p className="text-[11px] text-slate-500">{l}</p></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="bg-white py-20">
        <div className="wrap">
          <div className="text-center"><p className="eyebrow">How It Works</p>
            <h2 className="mx-auto mt-3 max-w-xl text-balance text-4xl font-extrabold">Simple Steps For Hassle&#8209;Free Shipping</h2></div>
          <ol className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-6 lg:gap-x-6">
            {steps.map(([I, t, d], i) => (
              <li key={t + i} className="relative flex flex-col items-center text-center">
                {i < 5 && <span className="absolute left-[60%] top-8 hidden w-[80%] border-t border-dashed border-slate-300 lg:block" />}
                <span className="relative grid h-[68px] w-[68px] place-items-center rounded-2xl bg-brand/15 text-brand"><I size={26} strokeWidth={1.5} /></span>
                <h3 className="mt-5 text-[14px] font-semibold leading-snug text-navy">{t}</h3>
                <p className="mt-2 max-w-[11rem] text-[12px] leading-relaxed text-slate-400">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Video */}
      <VideoSection />

      {/* Testimonials */}
      <section className="pb-20">
        <div className="wrap">
          <div className="text-center"><p className="eyebrow">Testimonials</p><h2 className="mt-3 text-4xl font-extrabold">What Our Customers Say</h2></div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {reviews.map(([n, r, i, q]) => (
              <figure key={n} className="card p-6">
                <div className="flex gap-1 text-brand">{[0, 1, 2, 3, 4].map((k) => <Star key={k} size={13} fill="currentColor" />)}</div>
                <blockquote className="mt-4 min-h-20 text-sm leading-relaxed text-slate-600">{q}</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-navy text-[11px] font-bold text-white">{i}</span>
                  <span className="text-sm font-bold">{n}<span className="block text-[11px] font-normal text-slate-400">{r}</span></span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Company info */}
      <section className="wrap pb-20">
        <div className="card grid overflow-hidden md:grid-cols-[1fr_1.3fr_1fr]">
          <Image src="/images/office-building.jpeg" alt="Vliet Shipping C.V. head office" width={400} height={300} className="h-full min-h-56 w-full object-cover" />
          <div className="p-8">
            <h2 className="text-2xl font-extrabold">Company Information</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-500">Vliet Shipping C.V. is your reliable partner in global logistics. We are committed to providing the best shipping solutions with integrity, transparency and professionalism.</p>
            <Link href="/about" className="btn btn-ghost mt-5">Learn More About Us <ArrowRight size={14} /></Link>
          </div>
          <dl className="space-y-4 border-t border-slate-100 p-8 md:border-l md:border-t-0">
            {facts.map(([I, k, v0]) => { const v = k === 'Address' ? co.address : v0; return (
              <div key={k} className="flex gap-3"><I size={16} className="mt-1 shrink-0 text-slate-400" /><div><dt className="text-[11px] text-slate-400">{k}</dt><dd className="text-sm font-semibold">{v}</dd></div></div>
            ); })}
          </dl>
        </div>
      </section>

      {/* Find us */}
      <section className="wrap pb-20">
        <div className="card grid overflow-hidden md:grid-cols-[1.4fr_1fr]">
          <OfficeMap lat={co.lat} lng={co.lng} address={co.address} className="h-72 md:h-full md:min-h-80" />
          <div className="p-8">
            <p className="eyebrow">Find Us</p>
            <h2 className="mt-2 text-2xl font-extrabold">Visit Our Office</h2>
            <p className="mt-3 flex gap-2 text-sm text-slate-600"><MapPin size={16} className="mt-0.5 shrink-0 text-brand" />{co.address}</p>
            <p className="mt-2 text-sm"><a href={telHref(co.phone)} className="font-semibold hover:text-brand">{co.phone}</a></p>
            <p className="mt-1 text-sm"><a href={`mailto:${co.email}`} className="font-semibold hover:text-brand">{co.email}</a></p>
            <p className="mt-3 text-sm text-slate-500">Mon–Fri 08:00–18:00</p>
            <Link href="/contact" className="btn btn-ghost mt-5">Contact Us <ArrowRight size={14} /></Link>
          </div>
        </div>
      </section>

      <CtaBand />
    </main>
  );
}
