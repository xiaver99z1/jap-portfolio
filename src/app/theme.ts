'use client';

import { createTheme } from '@mui/material/styles';

// Design tokens
// Ink   #0B1220  – page background, deep navy-black
// Paper #121A2B  – card / surface background
// Text  #E7ECF3  – primary text
// Muted #8B98AF  – secondary text
// Brass #D9A441  – primary accent (signature color, used sparingly)
// Signal#4FD1C5  – secondary accent (links, live/active states)

const theme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: '#0B1220',
      paper: '#121A2B',
    },
    primary: { main: '#D9A441', contrastText: '#0B1220' },
    secondary: { main: '#4FD1C5', contrastText: '#0B1220' },
    text: {
      primary: '#E7ECF3',
      secondary: '#8B98AF',
    },
    divider: 'rgba(231, 236, 243, 0.12)',
  },
  typography: {
    fontFamily: 'var(--font-body), "Inter", sans-serif',
    h1: {
      fontFamily: 'var(--font-display), sans-serif',
      fontWeight: 700,
      letterSpacing: '-0.02em',
    },
    h2: {
      fontFamily: 'var(--font-display), sans-serif',
      fontWeight: 600,
      letterSpacing: '-0.01em',
    },
    h3: {
      fontFamily: 'var(--font-display), sans-serif',
      fontWeight: 600,
    },
    h4: {
      fontFamily: 'var(--font-display), sans-serif',
      fontWeight: 600,
    },
    h5: {
      fontFamily: 'var(--font-display), sans-serif',
      fontWeight: 600,
    },
    button: {
      fontFamily: 'var(--font-display), sans-serif',
      fontWeight: 600,
      textTransform: 'none',
    },
  },
  shape: { borderRadius: 4 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: {
          scrollBehavior: 'smooth',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontFamily: 'var(--font-mono), monospace',
          fontSize: '0.72rem',
          borderRadius: 4,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 4,
        },
      },
    },
  },
});

export default theme;
