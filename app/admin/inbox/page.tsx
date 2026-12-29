import { Mail, MailOpen } from 'lucide-react';
import { requireAdmin } from '@/lib/auth';
import { fmtDate } from '@/lib/shipments';
import { listMessages } from '@/lib/inbox';
import { deleteMessage, markAllRead, setRead } from '../more-actions';

export default async function Inbox() {
  await requireAdmin();
  const msgs = await listMessages();
  const unread = msgs.filter((m) => !m.read).length;
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold">Inbox <span className="text-base font-normal text-slate-500">({unread} unread of {msgs.length})</span></h1>
        {unread > 0 && <form action={markAllRead}><button className="btn btn-dark">Mark all read</button></form>}
      </div>
      <ul className="space-y-3">
        {msgs.map((m) => (
          <li key={m.id} className={`card overflow-hidden ${m.read ? '' : 'ring-2 ring-brand/60'}`}>
            <details>
              <summary className="flex cursor-pointer list-none items-start gap-3 p-4">
                {m.read ? <MailOpen size={18} className="mt-0.5 shrink-0 text-slate-400" /> : <Mail size={18} className="mt-0.5 shrink-0 text-brand" />}
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-sm ${m.read ? '' : 'font-bold'}`}>{m.subject || '(no subject)'} <span className="font-normal text-slate-500">— {m.name}</span></p>
                  <p className="truncate text-xs text-slate-500">{m.message}</p>
                </div>
                <span className="shrink-0 text-xs text-slate-500">{fmtDate(m.created_at, true)}</span>
              </summary>
              <div className="border-t border-slate-100 p-4 text-sm">
                <p className="whitespace-pre-wrap">{m.message}</p>
                <p className="mt-4 text-xs text-slate-500">From <a href={`mailto:${m.email}`} className="font-semibold underline">{m.email}</a>{m.phone ? <> · <a href={`tel:${m.phone}`} className="underline">{m.phone}</a></> : null}</p>
                <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold">
                  <a href={`mailto:${m.email}?subject=${encodeURIComponent('Re: ' + (m.subject ?? ''))}`} className="underline">Reply by email</a>
                  <form action={setRead}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="read" value={m.read ? '0' : '1'} /><button className="underline">{m.read ? 'Mark unread' : 'Mark read'}</button></form>
                  <form action={deleteMessage}><input type="hidden" name="id" value={m.id} /><button className="text-red-600 underline">Delete</button></form>
                </div>
              </div>
            </details>
          </li>
        ))}
        {!msgs.length && <li className="card p-8 text-center text-sm text-slate-500">No messages yet. Messages sent from the Contact page appear here.</li>}
      </ul>
    </>
  );
}
