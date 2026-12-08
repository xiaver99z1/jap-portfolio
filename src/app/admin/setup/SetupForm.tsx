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
  Chip,
} from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import BrandLogo from '@/components/BrandLogo';
import { setupAdminAction } from '@/app/admin/actions';

export default function SetupForm() {
  const [state, action, pending] = useActionState(setupAdminAction, undefined);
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
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <BrandLogo size={38} subtitle="initial setup" tone="light" />
            <Chip
              icon={<ShieldOutlinedIcon sx={{ fontSize: 16 }} />}
              label="First Run"
              size="small"
              color="primary"
              variant="outlined"
            />
          </Box>

          <Typography variant="h5" sx={{ mb: 0.75 }}>
            Create Admin Account
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            No admin user exists in Neon DB yet. Set up your email and password to lock down your
            CMS.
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
                label="Admin Email"
                type="email"
                required
                fullWidth
                autoComplete="email"
                placeholder="you@example.com"
              />

              <TextField
                name="password"
                label="Password"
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
                label="Confirm Password"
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
        </CardContent>
      </Card>
    </Box>
  );
}
