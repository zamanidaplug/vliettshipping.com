import { getWidget } from '@/lib/widget';

// Public, cached for a minute so the chat widget doesn't hit the database on every page view.
export async function GET() {
  const w = await getWidget();
  const body = w.enabled
    ? { enabled: true, type: w.type, position: w.position, whatsapp: w.type === 'whatsapp' && w.whatsapp.number ? w.whatsapp : undefined, embed: w.type === 'embed' ? w.embed : undefined }
    : { enabled: false };
  return Response.json(body, { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } });
}
