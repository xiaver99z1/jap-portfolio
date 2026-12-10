'use client';

import { useActionState, useState } from 'react';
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
  InputAdornment,
  IconButton,
  Link as MLink,
} from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import BrandLogo from '@/components/BrandLogo';
import { resetPasswordAction } from '@/app/admin/actions';

type ResetPasswordFormProps = {
  token: string;
  email: string;
};

export default function ResetPasswordForm({ token, email }: ResetPasswordFormProps) {
  const [state, action, pending] = useActionState(resetPasswordAction, undefined);
  const [showPassword, setShowPassword] = useState(false);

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
            Set a new password
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Resetting password for <strong>{email}</strong>.
          </Typography>

          {state?.error && (
            <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
              {state.error}
            </Alert>
          )}

          <Box component="form" action={action}>
            <input type="hidden" name="token" value={token} />
            <Stack spacing={2.25}>
              <TextField
                name="password"
                label="New password"
                type={showPassword ? 'text' : 'password'}
                required
                fullWidth
                autoComplete="new-password"
                helperText="Minimum 8 characters"
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="Toggle password visibility"
                          onClick={() => setShowPassword((prev) => !prev)}
                          edge="end"
                        >
                          {showPassword ? (
                            <VisibilityOffOutlinedIcon fontSize="small" />
                          ) : (
                            <VisibilityOutlinedIcon fontSize="small" />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <TextField
                name="confirmPassword"
                label="Confirm new password"
                type={showPassword ? 'text' : 'password'}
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
                  bgcolor: '#5E35B1',
                  '&:hover': { bgcolor: '#4527A0' },
                }}
              >
                {pending ? 'Updating password...' : 'Update Password'}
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
