import { requireAdminOrSetup } from '@/lib/auth';
import { getAnalyticsSummary, type AnalyticsRange } from '@/lib/analytics';
import DbSetupNotice from '@/components/admin/DbSetupNotice';
import AdminShell from '@/components/admin/AdminShell';
import AnalyticsView from '@/components/admin/AnalyticsView';

export const dynamic = 'force-dynamic';

const VALID_RANGES: AnalyticsRange[] = ['7d', '30d', '90d', 'all'];

export default async function AdminAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const auth = await requireAdminOrSetup();
  if (auth.status === 'no_db') {
    return <DbSetupNotice />;
  }

  const params = await searchParams;
  const range: AnalyticsRange = VALID_RANGES.includes(params.range as AnalyticsRange)
    ? (params.range as AnalyticsRange)
    : '30d';

  const summary = await getAnalyticsSummary(range);

  return (
    <AdminShell userEmail={auth.user.email}>
      <AnalyticsView summary={summary} />
    </AdminShell>
  );
}
