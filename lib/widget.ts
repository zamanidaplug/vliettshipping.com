import { sql } from './shipments';

export type Widget = {
  enabled: boolean;
  type: 'whatsapp' | 'embed';
  position: 'left' | 'right';
  whatsapp: { number: string; message: string };
  embed: string; // pasted snippet from a chat provider (Tawk.to, Crisp, Tidio, ...)
};
export const defaultWidget: Widget = { enabled: false, type: 'whatsapp', position: 'right', whatsapp: { number: '', message: 'Hello, I need help with my shipment.' }, embed: '' };

export async function getWidget(): Promise<Widget> {
  const r = await sql`select value from settings where key = 'widget'`;
  return { ...defaultWidget, ...(r[0]?.value as Partial<Widget> | undefined) };
}
export const putWidget = (w: Widget) => sql`insert into settings (key, value) values ('widget', ${JSON.stringify(w)}::jsonb) on conflict (key) do update set value = excluded.value`;
