'use client';

import * as React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Alert,
  Stack,
  Avatar,
  Chip,
  Divider,
} from '@mui/material';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import RadioButtonUncheckedOutlinedIcon from '@mui/icons-material/RadioButtonUncheckedOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PasswordField from '@/components/admin/PasswordField';
import { ADMIN_TOKENS, PASSWORD_CONSTRAINTS } from '@/lib/constants';
import { changePasswordAction, type AuthFormState } from '@/app/admin/actions';

type AccountViewProps = {
  userEmail: string;
};

export default function AccountView({ userEmail }: AccountViewProps) {
  const [currentPassword, setCurrentPassword] = React.useState('');
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [touched, setTouched] = React.useState({
    current: false,
    next: false,
    confirm: false,
  });

  const handleSubmit = async (
    prevState: AuthFormState | undefined,
    formData: FormData
  ): Promise<AuthFormState> => {
    const result = await changePasswordAction(prevState, formData);
    if (result.success) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTouched({ current: false, next: false, confirm: false });
    }
    return result;
  };

  const [state, action, pending] = React.useActionState(handleSubmit, undefined);

  const rules = {
    minLength: newPassword.length >= PASSWORD_CONSTRAINTS.minLength,
    hasLetter: PASSWORD_CONSTRAINTS.letterRegex.test(newPassword),
    hasNumber: PASSWORD_CONSTRAINTS.numberRegex.test(newPassword),
    differsFromCurrent: currentPassword.length > 0 ? newPassword !== currentPassword : true,
    matchesConfirm: confirmPassword.length > 0 && newPassword === confirmPassword,
  };

  const clientCurrentError =
    touched.current && !currentPassword ? 'Current password is required.' : undefined;

  let clientNewError: string | undefined;
  if (touched.next) {
    if (!newPassword) {
      clientNewError = 'New password is required.';
    } else if (!rules.minLength) {
      clientNewError = `Must be at least ${PASSWORD_CONSTRAINTS.minLength} characters.`;
    } else if (!rules.hasLetter) {
      clientNewError = 'Must include at least one letter.';
    } else if (!rules.hasNumber) {
      clientNewError = 'Must include at least one number.';
    } else if (!rules.differsFromCurrent) {
      clientNewError = 'New password must differ from current password.';
    }
  }

  const clientConfirmError =
    touched.confirm && (!confirmPassword || newPassword !== confirmPassword)
      ? !confirmPassword
        ? 'Please confirm your new password.'
        : 'Passwords do not match.'
      : undefined;

  const isClientValid =
    Boolean(currentPassword) &&
    rules.minLength &&
    rules.hasLetter &&
    rules.hasNumber &&
    rules.differsFromCurrent &&
    rules.matchesConfirm;

  const currentError = clientCurrentError ?? state?.fieldErrors?.currentPassword;
  const newError = clientNewError ?? state?.fieldErrors?.newPassword;
  const confirmError = clientConfirmError ?? state?.fieldErrors?.confirmPassword;
  const initials = userEmail.slice(0, 2).toUpperCase();

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontSize: { xs: '1.5rem', sm: '1.75rem' }, mb: 0.5 }}>
          Account Settings
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Manage your admin profile and update your password.
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '4fr 8fr' },
          gap: 3,
          alignItems: 'start',
        }}
      >
        <Card>
          <CardContent sx={{ p: 3, textAlign: 'center' }}>
            <Avatar
              src="/profile.jpg"
              alt={userEmail}
              sx={{
                width: 84,
                height: 84,
                mx: 'auto',
                mb: 2,
                bgcolor: ADMIN_TOKENS.accent,
                fontSize: '1.5rem',
                fontWeight: 700,
                border: `3px solid ${ADMIN_TOKENS.accentSoft}`,
              }}
            >
              {initials}
            </Avatar>
            <Typography variant="h6" sx={{ mb: 0.25 }}>
              Portfolio Admin
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, wordBreak: 'break-word' }}>
              {userEmail}
            </Typography>
            <Chip
              label="Administrator"
              size="small"
              sx={{ bgcolor: ADMIN_TOKENS.accentSoft, color: ADMIN_TOKENS.accent, fontWeight: 600 }}
            />
            <Divider sx={{ my: 2.5 }} />
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.6 }}>
              Updating your password rotates your session token and automatically signs out any
              other active devices.
            </Typography>
          </CardContent>
        </Card>

        <Card>
          <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
              <LockOutlinedIcon sx={{ color: ADMIN_TOKENS.accent, fontSize: 22 }} />
              <Typography variant="h6">Change Password</Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Choose a strong password with at least {PASSWORD_CONSTRAINTS.minLength} characters,
              including letters and numbers.
            </Typography>

            {state?.success && (
              <Alert severity="success" sx={{ mb: 2.5, borderRadius: 2 }}>
                {state.success}
              </Alert>
            )}

            {state?.error && !state?.success && (
              <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
                {state.error}
              </Alert>
            )}

            <Box component="form" action={action} noValidate>
              <Stack spacing={2.25}>
                <PasswordField
                  name="currentPassword"
                  label="Current Password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, current: true }))}
                  error={Boolean(currentError)}
                  helperText={currentError}
                  required
                  fullWidth
                  autoComplete="current-password"
                />

                <PasswordField
                  name="newPassword"
                  label="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, next: true }))}
                  error={Boolean(newError)}
                  helperText={newError}
                  required
                  fullWidth
                  autoComplete="new-password"
                />

                <PasswordField
                  name="confirmPassword"
                  label="Confirm New Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, confirm: true }))}
                  error={Boolean(confirmError)}
                  helperText={confirmError}
                  required
                  fullWidth
                  autoComplete="new-password"
                />

                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    bgcolor: '#F8FAFC',
                    border: `1px solid ${ADMIN_TOKENS.border}`,
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{ fontWeight: 700, color: ADMIN_TOKENS.text, display: 'block', mb: 1 }}
                  >
                    Password requirements
                  </Typography>
                  <Stack spacing={0.75}>
                    {[
                      {
                        label: `At least ${PASSWORD_CONSTRAINTS.minLength} characters`,
                        ok: rules.minLength,
                      },
                      { label: 'Contains at least one letter (A–Z)', ok: rules.hasLetter },
                      { label: 'Contains at least one number (0–9)', ok: rules.hasNumber },
                      { label: 'Matches confirmation password', ok: rules.matchesConfirm },
                    ].map((item) => (
                      <Box key={item.label} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {item.ok ? (
                          <CheckCircleOutlineOutlinedIcon sx={{ fontSize: 16, color: '#00A76F' }} />
                        ) : (
                          <RadioButtonUncheckedOutlinedIcon sx={{ fontSize: 16, color: '#919EAB' }} />
                        )}
                        <Typography
                          variant="caption"
                          sx={{
                            color: item.ok ? '#00A76F' : '#637381',
                            fontWeight: item.ok ? 600 : 400,
                          }}
                        >
                          {item.label}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 0.5 }}>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={pending || !isClientValid}
                    sx={{
                      px: 3,
                      py: 1.15,
                      bgcolor: ADMIN_TOKENS.accent,
                      '&:hover': { bgcolor: ADMIN_TOKENS.accentDark },
                    }}
                  >
                    {pending ? 'Updating password...' : 'Update Password'}
                  </Button>
                </Box>
              </Stack>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
