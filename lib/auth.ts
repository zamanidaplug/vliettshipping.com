import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { sql } from './shipments';

const scryptP = promisify(scrypt) as (p: string, s: Buffer, n: number) => Promise<Buffer>;
const COOKIE = 'admin_session', DAYS = 7;

export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  return `${salt.toString('hex')}:${(await scryptP(pw, salt, 64)).toString('hex')}`;
}
export async function verifyPassword(pw: string, stored: string) {
  const [salt, hash] = stored.split(':');
  const h = await scryptP(pw, Buffer.from(salt, 'hex'), 64);
  return timingSafeEqual(h, Buffer.from(hash, 'hex'));
}

type Admin = { email: string; password_hash: string };
const getAdminRow = async () => (await sql`select email, password_hash from admins where id = 1`)[0] as Admin | undefined;

// The token is bound to the current email + password hash, so changing either one logs out every old session.
const sign = (exp: number, a: Admin) => createHmac('sha256', process.env.SESSION_SECRET!).update(`${exp}|${a.email}|${a.password_hash}`).digest('hex');

export async function startSession(a: Admin) {
  const exp = Date.now() + DAYS * 864e5;
  (await cookies()).set(COOKIE, `${exp}.${sign(exp, a)}`, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: DAYS * 86400 });
}
export async function endSession() { (await cookies()).delete(COOKIE); }

export async function getAdmin() {
  const v = (await cookies()).get(COOKIE)?.value;
  const [exp, sig] = v?.split('.') ?? [];
  if (!exp || !sig || +exp < Date.now()) return null;
  const a = await getAdminRow();
  if (!a) return null;
  const want = Buffer.from(sign(+exp, a)), got = Buffer.from(sig);
  return want.length === got.length && timingSafeEqual(want, got) ? a : null;
}
export async function requireAdmin() {
  const a = await getAdmin();
  if (!a) redirect('/admin/login');
  return a;
}

export async function checkLogin(email: string, password: string) {
  const a = await getAdminRow();
  if (!a) return null;
  const ok = await verifyPassword(password, a.password_hash); // always run, so timing doesn't reveal the email
  return ok && a.email === email.trim().toLowerCase() ? a : null;
}
export const setAdmin = async (email: string, hash: string) => {
  await sql`update admins set email = ${email.trim().toLowerCase()}, password_hash = ${hash} where id = 1`;
  return (await getAdminRow())!;
};
