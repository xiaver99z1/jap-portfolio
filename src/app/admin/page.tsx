import { requireAdminOrSetup } from '@/lib/auth';
import { fetchPortfolioRecordUncached } from '@/lib/portfolio';
import { getAnalyticsSummary } from '@/lib/analytics';
import { getUnreadMessageCount } from '@/lib/messages';
import DbSetupNotice from '@/components/admin/DbSetupNotice';
import AdminShell from '@/components/admin/AdminShell';
import DashboardView from '@/components/admin/DashboardView';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const auth = await requireAdminOrSetup();
  if (auth.status === 'no_db') {
    return <DbSetupNotice />;
  }

  const [record, analytics, unreadMessages] = await Promise.all([
    fetchPortfolioRecordUncached(),
    getAnalyticsSummary('30d'),
    getUnreadMessageCount(),
  ]);

  return (
    <AdminShell userEmail={auth.user.email} unreadMessages={unreadMessages}>
      <DashboardView record={record} analytics={analytics} unreadMessages={unreadMessages} />
    </AdminShell>
  );
}
