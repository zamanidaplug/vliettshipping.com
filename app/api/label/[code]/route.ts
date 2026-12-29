import { getShipment } from '@/lib/shipments';
import { buildLabel } from '@/lib/label';
import { buildLabelA6 } from '@/lib/labelA6';
import { getCompany } from '@/lib/site';

export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const s = await getShipment((await params).code);
  if (!s) return new Response('Shipment not found', { status: 404 });
  const { phone } = await getCompany();
  const url = new URL(req.url), base = process.env.SITE_URL ?? url.origin;
  const trackUrl = `${base}/track?tracking_number=${encodeURIComponent(s.code)}`;
  const a6 = url.searchParams.get('size') === 'a6';
  // A4: QR opens the tracking page; the barcode carries a short link (/t/CODE) to the same shipment. A6: barcode = plain code.
  const pdf = a6 ? await buildLabelA6(s, trackUrl, phone) : await buildLabel(s, trackUrl, `${base}/t/${s.code}`, phone);
  return new Response(Buffer.from(pdf), { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="label${a6 ? '-a6' : ''}-${s.code}.pdf"` } });
}
