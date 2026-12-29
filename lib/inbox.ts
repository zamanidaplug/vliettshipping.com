import { sql } from './shipments';

export type Message = { id: number; name: string; email: string; phone: string | null; subject: string | null; message: string; read: boolean; created_at: string };

export const addMessage = (m: { name: string; email: string; phone?: string; subject?: string; message: string }) =>
  sql`insert into messages (name, email, phone, subject, message) values (${m.name}, ${m.email}, ${m.phone ?? null}, ${m.subject ?? null}, ${m.message})`;
export const listMessages = async () => (await sql`select * from messages order by created_at desc limit 500`) as Message[];
export const unreadCount = async () => Number((await sql`select count(*) as n from messages where not read`)[0].n);
export const recentFromEmail = async (email: string) => Number((await sql`select count(*) as n from messages where lower(email) = lower(${email}) and created_at > now() - interval '10 minutes'`)[0].n);
