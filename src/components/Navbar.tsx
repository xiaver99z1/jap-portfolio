'use client';

import { Box, Stack, Link as MLink } from '@mui/material';
import BrandLogo from './BrandLogo';

const navLinks = [
  { label: 'Services', href: '#services' },
  { label: 'Experience', href: '#experience' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  return (
    <Box
      component="header"
      sx={{
        py: 2.5,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <MLink href="#" underline="none" sx={{ display: 'inline-flex', alignItems: 'center' }}>
        <BrandLogo size={36} subtitle="fullstack developer" tone="dark" />
      </MLink>

      <Stack
        component="nav"
        direction="row"
        spacing={{ xs: 1.5, sm: 3 }}
        sx={{ alignItems: 'center' }}
      >
        {navLinks.map((link) => (
          <MLink
            key={link.href}
            href={link.href}
            underline="none"
            sx={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.8rem',
              color: 'text.secondary',
              transition: 'color 0.15s ease',
              '&:hover': { color: 'secondary.main' },
            }}
          >
            {link.label}
          </MLink>
        ))}
      </Stack>
    </Box>
  );
}
