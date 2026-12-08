import { requireAdminOrSetup } from '@/lib/auth';
import { getPortfolioRecord } from '@/lib/portfolio';
import DbSetupNotice from '@/components/admin/DbSetupNotice';
import AdminShell from '@/components/admin/AdminShell';
import DashboardView from '@/components/admin/DashboardView';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const auth = await requireAdminOrSetup();
  if (auth.status === 'no_db') {
    return <DbSetupNotice />;
  }

  const record = await getPortfolioRecord();

  return (
    <AdminShell userEmail={auth.user.email}>
      <DashboardView record={record} />
    </AdminShell>
  );
}
