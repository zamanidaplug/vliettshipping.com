import { Check } from 'lucide-react';

const STEPS = ['Booked', 'Picked up', 'In Transit', 'Out for Delivery', 'Delivered'];
const index = (status: string) => (status === 'Customs' ? 2 : Math.max(0, STEPS.indexOf(status)));

export default function ProgressSteps({ status }: { status: string }) {
  const cur = index(status);
  return (
    <ol className="flex" aria-label={`Progress: ${status}`}>
      {STEPS.map((t, i) => (
        <li key={t} className="relative flex flex-1 flex-col items-center text-center" aria-current={i === cur ? 'step' : undefined}>
          {i > 0 && <span className={`absolute right-1/2 top-3.5 h-0.5 w-full ${i <= cur ? 'bg-brand' : 'bg-slate-200'}`} />}
          <span className={`relative z-10 grid h-7 w-7 place-items-center rounded-full border-2 text-[11px] font-bold ${i < cur ? 'border-brand bg-brand text-navy' : i === cur ? 'border-brand bg-white text-navy ring-4 ring-brand/25' : 'border-slate-200 bg-white text-slate-400'}`}>
            {i < cur || (i === cur && status === 'Delivered') ? <Check size={14} /> : i + 1}
          </span>
          <span className={`mt-2 px-0.5 text-[10px] font-semibold leading-tight sm:text-xs ${i <= cur ? 'text-navy' : 'text-slate-400'}`}>{t}</span>
        </li>
      ))}
    </ol>
  );
}
