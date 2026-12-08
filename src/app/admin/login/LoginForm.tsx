'use client';

import { useActionState, useState } from 'react';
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
import { loginAdminAction } from '@/app/admin/actions';

export default function LoginForm() {
  const [state, action, pending] = useActionState(loginAdminAction, undefined);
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
      <Card sx={{ maxWidth: 420, width: '100%' }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Box sx={{ mb: 3 }}>
            <BrandLogo size={38} subtitle="admin console" tone="light" />
          </Box>

          <Typography variant="h5" sx={{ mb: 0.75 }}>
            Sign in to Admin
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Manage your portfolio content stored in Neon PostgreSQL.
          </Typography>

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

              <TextField
                name="password"
                label="Password"
                type={showPassword ? 'text' : 'password'}
                required
                fullWidth
                autoComplete="current-password"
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

          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <MLink href="/" underline="hover" variant="body2" color="text.secondary">
              ← Back to live portfolio
            </MLink>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
