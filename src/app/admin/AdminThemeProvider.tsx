'use client';

import * as React from 'react';
import { createTheme, ThemeProvider, Box } from '@mui/material';

const adminTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1877F2',
      light: '#5BA4FA',
      dark: '#0C53B7',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#8E33FF',
      light: '#C684FF',
      dark: '#5119B7',
      contrastText: '#FFFFFF',
    },
    success: {
      main: '#00A76F',
    },
    warning: {
      main: '#FFAB00',
    },
    error: {
      main: '#FF5630',
    },
    background: {
      default: '#F9FAFB',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#1C252E',
      secondary: '#637381',
    },
    divider: 'rgba(145, 158, 171, 0.2)',
  },
  typography: {
    fontFamily: 'var(--font-body), "Inter", sans-serif',
    h1: { fontFamily: 'var(--font-display), sans-serif', fontWeight: 700 },
    h2: { fontFamily: 'var(--font-display), sans-serif', fontWeight: 700 },
    h3: { fontFamily: 'var(--font-display), sans-serif', fontWeight: 700 },
    h4: { fontFamily: 'var(--font-display), sans-serif', fontWeight: 700 },
    h5: { fontFamily: 'var(--font-display), sans-serif', fontWeight: 600 },
    h6: { fontFamily: 'var(--font-display), sans-serif', fontWeight: 600 },
    button: {
      fontFamily: 'var(--font-body), "Inter", sans-serif',
      fontWeight: 600,
      textTransform: 'none',
    },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 0 2px 0 rgba(145, 158, 171, 0.2), 0 12px 24px -4px rgba(145, 158, 171, 0.12)',
          border: 'none',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 500,
        },
      },
    },
  },
});

export default function AdminThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={adminTheme}>
      <Box
        sx={{
          minHeight: '100vh',
          bgcolor: '#F9FAFB',
          color: '#1C252E',
        }}
      >
        {children}
      </Box>
    </ThemeProvider>
  );
}
