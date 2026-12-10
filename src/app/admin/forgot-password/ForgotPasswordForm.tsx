'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { Box, TextField, Button, Alert, Stack, Link as MLink } from '@mui/material';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import AuthCardShell from '@/components/admin/AuthCardShell';
import { ADMIN_TOKENS } from '@/lib/constants';
import { requestPasswordResetAction } from '@/app/admin/actions';

export default function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordResetAction, undefined);

  return (
    <AuthCardShell
      title="Forgot your password?"
      subtitle="Enter your admin email address and we'll send you a secure link to reset your password."
      footerLink={{ href: '/admin/login', label: '← Back to sign in' }}
    >
      {state?.error && (
        <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
          {state.error}
        </Alert>
      )}

      {state?.success && (
        <Alert
          severity="success"
          icon={<MarkEmailReadOutlinedIcon fontSize="inherit" />}
          sx={{ mb: 2.5, borderRadius: 2 }}
        >
          {state.success}
        </Alert>
      )}

      {state?.devResetUrl && (
        <Alert severity="info" sx={{ mb: 2.5, borderRadius: 2 }}>
          <strong>Dev mode (no email provider set):</strong>{' '}
          <MLink component={Link} href={state.devResetUrl} underline="always">
            Open reset password link
          </MLink>
        </Alert>
      )}

      <Box component="form" action={action}>
        <Stack spacing={2.25}>
          <TextField
            name="email"
            label="Admin email address"
            type="email"
            required
            fullWidth
            autoComplete="email"
            placeholder="you@example.com"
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
            {pending ? 'Sending reset link...' : 'Send Reset Link'}
          </Button>
        </Stack>
      </Box>
    </AuthCardShell>
  );
}
