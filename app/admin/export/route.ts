import { requireAdmin } from '@/lib/auth';
import { listShipments } from '@/lib/shipments';
import { templateCsv, toCsv } from '@/lib/csv';

export async function GET(req: Request) {
  await requireAdmin();
  const tpl = new URL(req.url).searchParams.has('template');
  const body = tpl ? templateCsv() : toCsv(await listShipments());
  return new Response('\uFEFF' + body, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${tpl ? 'shipments-template' : 'shipments'}.csv"` } });
}
