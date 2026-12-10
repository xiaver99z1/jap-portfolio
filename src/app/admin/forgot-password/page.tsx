import { redirect } from 'next/navigation';
import { isDatabaseConfigured } from '@/lib/db';
import { getAdminUserCount, getCurrentAdmin } from '@/lib/auth';
import DbSetupNotice from '@/components/admin/DbSetupNotice';
import ForgotPasswordForm from './ForgotPasswordForm';

export const dynamic = 'force-dynamic';

export default async function ForgotPasswordPage() {
  if (!isDatabaseConfigured()) {
    return <DbSetupNotice />;
  }

  const count = await getAdminUserCount();
  if (count === 0) {
    redirect('/admin/setup');
  }

  const current = await getCurrentAdmin();
  if (current) {
    redirect('/admin');
  }

  return <ForgotPasswordForm />;
}
