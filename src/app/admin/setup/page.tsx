import { redirect } from 'next/navigation';
import { isDatabaseConfigured } from '@/lib/db';
import { getAdminUserCount, getCurrentAdmin } from '@/lib/auth';
import DbSetupNotice from '@/components/admin/DbSetupNotice';
import SetupForm from './SetupForm';

export const dynamic = 'force-dynamic';

export default async function AdminSetupPage() {
  if (!isDatabaseConfigured()) {
    return <DbSetupNotice />;
  }

  const count = await getAdminUserCount();
  if (count > 0) {
    const current = await getCurrentAdmin();
    redirect(current ? '/admin' : '/admin/login');
  }

  return <SetupForm />;
}
