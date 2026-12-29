import { Eye, FileCheck, Lock, Package, ShieldCheck } from 'lucide-react';

const orbit = [[Lock, 'top-[2%] left-1/2 -translate-x-1/2'], [Eye, 'top-1/2 right-[2%] -translate-y-1/2'], [FileCheck, 'bottom-[2%] left-1/2 -translate-x-1/2'], [Package, 'top-1/2 left-[2%] -translate-y-1/2']] as const;

// Shield surrounded by protective rings and four safeguards.
export default function SecureArt() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-sm" role="img" aria-label="A shield protecting a parcel with locks, monitoring and documents around it">
      <div className="motion-safe-anim absolute inset-[6%] animate-[spin-slow_40s_linear_infinite] rounded-full border-2 border-dashed border-white/20" />
      <div className="absolute inset-[22%] rounded-full border border-white/15 bg-white/5" />
      <div className="absolute inset-[34%] grid place-items-center rounded-full bg-brand/15 ring-8 ring-brand/10"><ShieldCheck size={84} strokeWidth={1.4} className="text-brand" /></div>
      {orbit.map(([I, pos], i) => <span key={i} className={`absolute grid h-14 w-14 place-items-center rounded-2xl bg-white text-navy shadow-xl ${pos}`}><I size={24} /></span>)}
    </div>
  );
}
