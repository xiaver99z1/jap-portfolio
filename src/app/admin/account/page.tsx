import { requireAdminOrSetup } from '@/lib/auth';
import DbSetupNotice from '@/components/admin/DbSetupNotice';
import AdminShell from '@/components/admin/AdminShell';
import AccountView from '@/components/admin/AccountView';

export const dynamic = 'force-dynamic';

export default async function AdminAccountPage() {
  const auth = await requireAdminOrSetup();
  if (auth.status === 'no_db') {
    return <DbSetupNotice />;
  }

  return (
    <AdminShell userEmail={auth.user.email}>
      <AccountView userEmail={auth.user.email} />
    </AdminShell>
  );
}
