'use client';
import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

// Tracking code with a one-click copy. `iconOnly` renders just the copy button (for use next to a link).
export default function CopyCode({ code, iconOnly = false, className = '' }: { code: string; iconOnly?: boolean; className?: string }) {
  const [done, setDone] = useState(false);
  const copy = async (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    try { await navigator.clipboard.writeText(code); } catch { prompt('Copy tracking code', code); return; }
    setDone(true); setTimeout(() => setDone(false), 1800);
  };
  const Icon = done ? Check : Copy;
  return (
    <button type="button" onClick={copy} title="Copy tracking code" aria-label={done ? 'Copied' : `Copy tracking code ${code}`}
      className={`inline-flex items-center gap-2 rounded-md transition active:scale-95 ${iconOnly ? 'h-8 w-8 justify-center hover:bg-slate-100' : 'hover:bg-black/5'} ${done ? 'text-emerald-600' : ''} ${className}`}>
      {!iconOnly && <span>{code}</span>}
      <Icon size={iconOnly ? 15 : 16} className={done ? '' : 'opacity-60'} />
      {!iconOnly && done && <span className="text-xs font-semibold">Copied</span>}
    </button>
  );
}
