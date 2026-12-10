'use client';

import * as React from 'react';
import {
  Box,
  Container,
  Stack,
  Link as MLink,
  IconButton,
  Collapse,
} from '@mui/material';
import MenuOutlinedIcon from '@mui/icons-material/MenuOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import BrandLogo from './BrandLogo';

const navLinks = [
  { label: 'Services', href: '#services' },
  { label: 'Experience', href: '#experience' },
  { label: 'Skills', href: '#skills' },
  { label: 'Education', href: '#education' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = React.useState(false);

  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 1100,
        bgcolor: 'rgba(11, 18, 32, 0.88)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Container maxWidth="md">
        <Box
          sx={{
            py: 1.75,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <MLink
            href="#"
            underline="none"
            onClick={() => setMenuOpen(false)}
            sx={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}
          >
            <BrandLogo size={34} subtitle="fullstack developer" tone="dark" />
          </MLink>

          {/* Desktop nav links */}
          <Stack
            component="nav"
            direction="row"
            spacing={3}
            sx={{
              display: { xs: 'none', sm: 'flex' },
              alignItems: 'center',
            }}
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

          {/* Mobile menu toggle button */}
          <IconButton
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            sx={{
              display: { xs: 'inline-flex', sm: 'none' },
              color: menuOpen ? 'primary.main' : 'text.primary',
              border: '1px solid',
              borderColor: menuOpen ? 'primary.main' : 'divider',
              borderRadius: 1.5,
              p: 0.9,
            }}
          >
            {menuOpen ? <CloseOutlinedIcon fontSize="small" /> : <MenuOutlinedIcon fontSize="small" />}
          </IconButton>
        </Box>

        {/* Mobile collapsible menu */}
        <Collapse in={menuOpen} timeout="auto" unmountOnExit>
          <Stack
            component="nav"
            spacing={0.5}
            sx={{
              display: { xs: 'flex', sm: 'none' },
              pb: 2,
              pt: 0.75,
              borderTop: '1px solid',
              borderColor: 'divider',
            }}
          >
            {navLinks.map((link) => (
              <MLink
                key={link.href}
                href={link.href}
                underline="none"
                onClick={() => setMenuOpen(false)}
                sx={{
                  py: 1.15,
                  px: 1.5,
                  borderRadius: 1,
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.88rem',
                  color: 'text.primary',
                  transition: 'background-color 0.15s ease, color 0.15s ease',
                  '&:hover': {
                    bgcolor: 'rgba(79, 209, 197, 0.08)',
                    color: 'secondary.main',
                  },
                }}
              >
                {`> ${link.label}`}
              </MLink>
            ))}
          </Stack>
        </Collapse>
      </Container>
    </Box>
  );
}
