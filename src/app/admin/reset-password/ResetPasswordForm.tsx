'use client';

import { useActionState } from 'react';
import { Box, Button, Alert, Stack } from '@mui/material';
import AuthCardShell from '@/components/admin/AuthCardShell';
import PasswordField from '@/components/admin/PasswordField';
import { ADMIN_TOKENS, PASSWORD_CONSTRAINTS } from '@/lib/constants';
import { resetPasswordAction } from '@/app/admin/actions';

type ResetPasswordFormProps = {
  token: string;
  email: string;
};

export default function ResetPasswordForm({ token, email }: ResetPasswordFormProps) {
  const [state, action, pending] = useActionState(resetPasswordAction, undefined);

  return (
    <AuthCardShell
      title="Set a new password"
      subtitle={
        <>
          Resetting password for <strong>{email}</strong>.
        </>
      }
      footerLink={{ href: '/admin/login', label: '← Back to sign in' }}
    >
      {state?.error && (
        <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
          {state.error}
        </Alert>
      )}

      <Box component="form" action={action}>
        <input type="hidden" name="token" value={token} />
        <Stack spacing={2.25}>
          <PasswordField
            name="password"
            label="New password"
            required
            fullWidth
            autoComplete="new-password"
            helperText={`Minimum ${PASSWORD_CONSTRAINTS.minLength} characters`}
          />

          <PasswordField
            name="confirmPassword"
            label="Confirm new password"
            required
            fullWidth
            autoComplete="new-password"
          />

          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            disabled={pending}
            sx={{
              mt: 0.5,
              py: 1.35,
              bgcolor: ADMIN_TOKENS.accent,
              '&:hover': { bgcolor: ADMIN_TOKENS.accentDark },
            }}
          >
            {pending ? 'Updating password...' : 'Update Password'}
          </Button>
        </Stack>
      </Box>
    </AuthCardShell>
  );
}
