import { Suspense } from 'react';
import { requireAdminOrSetup } from '@/lib/auth';
import { fetchPortfolioRecordUncached } from '@/lib/portfolio';
import { getUnreadMessageCount } from '@/lib/messages';
import DbSetupNotice from '@/components/admin/DbSetupNotice';
import AdminShell from '@/components/admin/AdminShell';
import CmsEditor from '@/components/admin/CmsEditor';

export const dynamic = 'force-dynamic';

export default async function AdminCmsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const auth = await requireAdminOrSetup();
  if (auth.status === 'no_db') {
    return <DbSetupNotice />;
  }

  const [record, params, unreadMessages] = await Promise.all([
    fetchPortfolioRecordUncached(),
    searchParams,
    getUnreadMessageCount(),
  ]);

  return (
    <AdminShell userEmail={auth.user.email} unreadMessages={unreadMessages}>
      <Suspense fallback={null}>
        <CmsEditor
          initialData={record.data}
          initialUpdatedAt={record.updatedAt}
          initialTab={params.tab}
        />
      </Suspense>
    </AdminShell>
  );
}
