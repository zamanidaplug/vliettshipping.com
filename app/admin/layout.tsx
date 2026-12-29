import { getAdmin } from '@/lib/auth';
import { unreadCount } from '@/lib/inbox';
import AdminNav from '@/components/admin/AdminNav';
import { logout } from './actions';

export const metadata = { title: 'Admin', robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const a = await getAdmin();
  const unread = a ? await unreadCount().catch(() => 0) : 0;
  return (
    <div className="min-h-screen bg-bg">
      {a && <AdminNav email={a.email} logout={logout} unread={unread} />}
      <div className="wrap py-8">{children}</div>
    </div>
  );
}
