'use client';

import { useActionState } from 'react';
import { Box, TextField, Button, Alert, Stack, Chip } from '@mui/material';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import AuthCardShell from '@/components/admin/AuthCardShell';
import PasswordField from '@/components/admin/PasswordField';
import { PASSWORD_CONSTRAINTS } from '@/lib/constants';
import { setupAdminAction } from '@/app/admin/actions';

export default function SetupForm() {
  const [state, action, pending] = useActionState(setupAdminAction, undefined);

  return (
    <AuthCardShell
      title="Create Admin Account"
      subtitle="No admin user exists yet. Set up your email and password to lock down your CMS."
      headerBadge={
        <Chip
          icon={<ShieldOutlinedIcon sx={{ fontSize: 16 }} />}
          label="First Run"
          size="small"
          color="primary"
          variant="outlined"
        />
      }
    >
      {state?.error && (
        <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
          {state.error}
        </Alert>
      )}

      <Box component="form" action={action}>
        <Stack spacing={2.25}>
          <TextField
            name="email"
            label="Admin Email"
            type="email"
            required
            fullWidth
            autoComplete="email"
            placeholder="you@example.com"
          />

          <PasswordField
            name="password"
            label="Password"
            required
            fullWidth
            autoComplete="new-password"
            helperText={`Minimum ${PASSWORD_CONSTRAINTS.minLength} characters`}
          />

          <PasswordField
            name="confirmPassword"
            label="Confirm Password"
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
              mt: 1,
              py: 1.35,
              bgcolor: '#1C252E',
              '&:hover': { bgcolor: '#2D3A46' },
            }}
          >
            {pending ? 'Creating admin account...' : 'Complete Setup & Sign In'}
          </Button>
        </Stack>
      </Box>
    </AuthCardShell>
  );
}
