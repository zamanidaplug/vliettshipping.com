import { getShipment } from '@/lib/shipments';
import { buildLabel } from '@/lib/label';

export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const s = await getShipment((await params).code);
  if (!s) return new Response('Shipment not found', { status: 404 });
  const url = new URL(req.url);
  const pdf = await buildLabel(s, `${url.origin}/track?tracking_number=${encodeURIComponent(s.code)}`);
  return new Response(Buffer.from(pdf), { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="label-${s.code}.pdf"` } });
}
