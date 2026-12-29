'use client';
import { useState } from 'react';

const f = 'h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:ring-2 focus:ring-brand';

export default function ContactForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('sending');
    const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))) });
    setState(r.ok ? 'ok' : 'err');
  }
  if (state === 'ok') return <p role="status" className="rounded-xl bg-green-50 p-6 text-sm text-green-800">Thank you — we’ll get back to you within one business hour.</p>;
  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <input name="name" required placeholder="Your name" aria-label="Name" className={f} />
      <input name="email" type="email" required placeholder="Email address" aria-label="Email" className={f} />
      <input name="phone" placeholder="Phone (optional)" aria-label="Phone" className={f} />
      <input name="subject" required placeholder="Subject" aria-label="Subject" className={f} />
      <textarea name="message" required rows={5} placeholder="How can we help?" aria-label="Message" className={`${f} h-auto py-3 sm:col-span-2`} />
      <button disabled={state === 'sending'} className="btn btn-brand justify-center sm:col-span-2">{state === 'sending' ? 'Sending…' : 'Send Message'}</button>
      {state === 'err' && <p role="alert" className="text-sm text-red-600 sm:col-span-2">Something went wrong. Please try again or call us.</p>}
    </form>
  );
}
