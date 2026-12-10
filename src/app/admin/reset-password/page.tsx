import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Box, Card, CardContent, Typography, Alert, Button } from '@mui/material';
import { isDatabaseConfigured } from '@/lib/db';
import { getAdminUserCount, verifyPasswordResetToken } from '@/lib/auth';
import DbSetupNotice from '@/components/admin/DbSetupNotice';
import BrandLogo from '@/components/BrandLogo';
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
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 3,
          background:
            'radial-gradient(circle at 10% 10%, rgba(24, 119, 242, 0.08), transparent 40%), radial-gradient(circle at 90% 90%, rgba(142, 51, 255, 0.08), transparent 40%), #F9FAFB',
        }}
      >
        <Card sx={{ maxWidth: 440, width: '100%' }}>
          <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
            <Box sx={{ mb: 3 }}>
              <BrandLogo size={38} subtitle="admin console" tone="light" />
            </Box>
            <Typography variant="h5" sx={{ mb: 1.5 }}>
              Reset link expired
            </Typography>
            <Alert severity="warning" sx={{ mb: 3, borderRadius: 2 }}>
              This password reset link is invalid, already used, or has expired (links expire after
              30 minutes).
            </Alert>
            <Button
              component={Link}
              href="/admin/forgot-password"
              variant="contained"
              fullWidth
              sx={{ py: 1.25, bgcolor: '#5E35B1', '&:hover': { bgcolor: '#4527A0' } }}
            >
              Request a New Reset Link
            </Button>
          </CardContent>
        </Card>
      </Box>
    );
  }

  return <ResetPasswordForm token={rawToken} email={verified.email} />;
}
