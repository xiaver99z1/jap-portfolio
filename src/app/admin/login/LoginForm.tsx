'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { Box, TextField, Button, Alert, Stack, Link as MLink } from '@mui/material';
import AuthCardShell from '@/components/admin/AuthCardShell';
import PasswordField from '@/components/admin/PasswordField';
import { ADMIN_TOKENS } from '@/lib/constants';
import { loginAdminAction } from '@/app/admin/actions';

export default function LoginForm({ resetSuccess = false }: { resetSuccess?: boolean }) {
  const [state, action, pending] = useActionState(loginAdminAction, undefined);

  return (
    <AuthCardShell
      title="Sign in to Admin"
      maxWidth={420}
      footerLink={{ href: '/', label: '← Back to live portfolio' }}
    >
      {resetSuccess && !state?.error && (
        <Alert severity="success" sx={{ mb: 2.5, borderRadius: 2 }}>
          Password updated successfully. Sign in with your new password.
        </Alert>
      )}

      {state?.error && (
        <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
          {state.error}
        </Alert>
      )}

      <Box component="form" action={action}>
        <Stack spacing={2.25}>
          <TextField
            name="email"
            label="Email address"
            type="email"
            required
            fullWidth
            autoComplete="email"
          />

          <PasswordField
            name="password"
            label="Password"
            required
            fullWidth
            autoComplete="current-password"
          />

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: -1 }}>
            <MLink
              component={Link}
              href="/admin/forgot-password"
              underline="hover"
              variant="body2"
              sx={{ color: ADMIN_TOKENS.accent, fontWeight: 500 }}
            >
              Forgot password?
            </MLink>
          </Box>

          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            disabled={pending}
            sx={{
              mt: 0.5,
              py: 1.35,
              bgcolor: '#1C252E',
              '&:hover': { bgcolor: '#2D3A46' },
            }}
          >
            {pending ? 'Signing in...' : 'Sign in'}
          </Button>
        </Stack>
      </Box>
    </AuthCardShell>
  );
}
