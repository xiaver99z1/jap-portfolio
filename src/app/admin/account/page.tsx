import { requireAdminOrSetup } from '@/lib/auth';
import { getUnreadMessageCount } from '@/lib/messages';
import DbSetupNotice from '@/components/admin/DbSetupNotice';
import AdminShell from '@/components/admin/AdminShell';
import AccountView from '@/components/admin/AccountView';

export const dynamic = 'force-dynamic';

export default async function AdminAccountPage() {
  const auth = await requireAdminOrSetup();
  if (auth.status === 'no_db') {
    return <DbSetupNotice />;
  }

  const unreadMessages = await getUnreadMessageCount();

  return (
    <AdminShell userEmail={auth.user.email} unreadMessages={unreadMessages}>
      <AccountView userEmail={auth.user.email} />
    </AdminShell>
  );
}
