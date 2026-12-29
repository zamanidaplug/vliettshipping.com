import { addMessage, recentFromEmail } from '@/lib/inbox';

const cap = (v: unknown, n: number) => String(v ?? '').trim().slice(0, n);

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b) return Response.json({ error: 'Bad request' }, { status: 400 });
  if (b.website) return Response.json({ ok: true }); // honeypot: bots fill the hidden field, pretend success
  const m = { name: cap(b.name, 120), email: cap(b.email, 200), phone: cap(b.phone, 40), subject: cap(b.subject, 200), message: cap(b.message, 5000) };
  if (!m.name || !/^\S+@\S+\.\S+$/.test(m.email) || !m.message) return Response.json({ error: 'Missing or invalid fields' }, { status: 422 });
  if ((await recentFromEmail(m.email)) >= 3) return Response.json({ error: 'Too many messages, try again later' }, { status: 429 });
  await addMessage(m);
  return Response.json({ ok: true });
}
