import { getShipment } from '@/lib/shipments';
import { buildWaybill } from '@/lib/waybill';
import { getCompany } from '@/lib/site';

export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const s = await getShipment((await params).code);
  if (!s) return new Response('Shipment not found', { status: 404 });
  const { phone, address } = await getCompany();
  const base = process.env.SITE_URL ?? new URL(req.url).origin;
  const pdf = await buildWaybill(s, `${base}/track?tracking_number=${encodeURIComponent(s.code)}`, `${base}/t/${s.code}`, phone, address);
  return new Response(Buffer.from(pdf), { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="waybill-${s.code}.pdf"` } });
}
