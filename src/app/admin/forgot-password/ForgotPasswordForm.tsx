'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Alert,
  Stack,
  Link as MLink,
} from '@mui/material';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import BrandLogo from '@/components/BrandLogo';
import { requestPasswordResetAction } from '@/app/admin/actions';

export default function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordResetAction, undefined);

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

          <Typography variant="h5" sx={{ mb: 0.75 }}>
            Forgot your password?
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Enter your admin email address and we&apos;ll send you a secure link to reset your
            password.
          </Typography>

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
                  bgcolor: '#5E35B1',
                  '&:hover': { bgcolor: '#4527A0' },
                }}
              >
                {pending ? 'Sending reset link...' : 'Send Reset Link'}
              </Button>
            </Stack>
          </Box>

          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <MLink
              component={Link}
              href="/admin/login"
              underline="hover"
              variant="body2"
              color="text.secondary"
            >
              ← Back to sign in
            </MLink>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
