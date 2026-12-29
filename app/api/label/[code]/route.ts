import { getShipment } from '@/lib/shipments';
import { buildLabel } from '@/lib/label';

export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const s = await getShipment((await params).code);
  if (!s) return new Response('Shipment not found', { status: 404 });
  const base = process.env.SITE_URL ?? new URL(req.url).origin;
  // QR opens the tracking page; the barcode carries a short link to the same shipment (/t/CODE redirects there)
  const pdf = await buildLabel(s, `${base}/track?tracking_number=${encodeURIComponent(s.code)}`, `${base}/t/${s.code}`);
  return new Response(Buffer.from(pdf), { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="label-${s.code}.pdf"` } });
}
