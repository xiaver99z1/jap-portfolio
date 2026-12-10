import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Alert, Button } from '@mui/material';
import { isDatabaseConfigured } from '@/lib/db';
import { getAdminUserCount, verifyPasswordResetToken } from '@/lib/auth';
import { ADMIN_TOKENS } from '@/lib/constants';
import DbSetupNotice from '@/components/admin/DbSetupNotice';
import AuthCardShell from '@/components/admin/AuthCardShell';
import ResetPasswordForm from './ResetPasswordForm';

export const dynamic = 'force-dynamic';

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  if (!isDatabaseConfigured()) {
    return <DbSetupNotice />;
  }

  const count = await getAdminUserCount();
  if (count === 0) {
    redirect('/admin/setup');
  }

  const params = await searchParams;
  const rawToken = params.token?.trim() ?? '';
  const verified = rawToken ? await verifyPasswordResetToken(rawToken) : null;

  if (!verified) {
    return (
      <AuthCardShell title="Reset link expired">
        <Alert severity="warning" sx={{ mb: 3, borderRadius: 2 }}>
          This password reset link is invalid, already used, or has expired (links expire after 30
          minutes).
        </Alert>
        <Button
          component={Link}
          href="/admin/forgot-password"
          variant="contained"
          fullWidth
          sx={{
            py: 1.25,
            bgcolor: ADMIN_TOKENS.accent,
            '&:hover': { bgcolor: ADMIN_TOKENS.accentDark },
          }}
        >
          Request a New Reset Link
        </Button>
      </AuthCardShell>
    );
  }

  return <ResetPasswordForm token={rawToken} email={verified.email} />;
}
