'use client';
import { useState } from 'react';
import { Check, Link2, Share2 } from 'lucide-react';

export default function ShareButtons({ code }: { code: string }) {
  const [done, setDone] = useState(false);
  const url = () => `${location.origin}/track?tracking_number=${encodeURIComponent(code)}`;
  const copy = async () => { try { await navigator.clipboard.writeText(url()); setDone(true); setTimeout(() => setDone(false), 2000); } catch { prompt('Copy this link', url()); } };
  const share = () => navigator.share?.({ title: `Shipment ${code}`, url: url() }).catch(() => {});
  const cls = 'flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-navy active:bg-slate-50';
  return (
    <div className="flex gap-2">
      <button type="button" onClick={copy} className={cls}>{done ? <Check size={16} className="text-emerald-600" /> : <Link2 size={16} />}{done ? 'Copied' : 'Copy link'}</button>
      <button type="button" onClick={share} className={cls}><Share2 size={16} />Share</button>
    </div>
  );
}
