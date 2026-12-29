import { Anchor } from 'lucide-react';
export default function Logo() {
  return (
    <span className="flex items-center gap-2 font-display text-sm font-extrabold tracking-wide text-white">
      <span className="grid h-8 w-8 place-items-center rounded-full border border-brand/40 text-brand"><Anchor size={16} /></span>
      VLIET SHIPPING C.V.
    </span>
  );
}
