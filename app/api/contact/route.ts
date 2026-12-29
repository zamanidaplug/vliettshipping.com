// ponytail: stub — validates and accepts. Persist to Neon / send email once connected.
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b?.name || !b?.email || !b?.message) return Response.json({ error: 'Missing fields' }, { status: 422 });
  return Response.json({ ok: true });
}
