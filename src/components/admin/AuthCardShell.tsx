'use client';

import * as React from 'react';
import Link from 'next/link';
import { Box, Card, CardContent, Typography, Link as MLink } from '@mui/material';
import BrandLogo from '@/components/BrandLogo';
import { ADMIN_TOKENS } from '@/lib/constants';

type AuthCardShellProps = {
  title: string;
  subtitle?: React.ReactNode;
  headerBadge?: React.ReactNode;
  maxWidth?: number;
  footerLink?: { href: string; label: string };
  children: React.ReactNode;
};

export default function AuthCardShell({
  title,
  subtitle,
  headerBadge,
  maxWidth = 440,
  footerLink,
  children,
}: AuthCardShellProps) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3,
        background: ADMIN_TOKENS.authBackdrop,
      }}
    >
      <Box sx={{ mb: 3 }}>
        <Link href="/" style={{ textDecoration: 'none' }}>
          <BrandLogo size={40} tone="light" />
        </Link>
      </Box>

      <Card sx={{ maxWidth, width: '100%' }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 1.5,
              mb: subtitle ? 1 : 3,
            }}
          >
            <Typography variant="h5">{title}</Typography>
            {headerBadge}
          </Box>

          {subtitle && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {subtitle}
            </Typography>
          )}

          {children}

          {footerLink && (
            <Box sx={{ mt: 3, textAlign: 'center' }}>
              <MLink
                component={Link}
                href={footerLink.href}
                underline="hover"
                variant="body2"
                color="text.secondary"
              >
                {footerLink.label}
              </MLink>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
