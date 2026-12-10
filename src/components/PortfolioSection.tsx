'use client';

import * as React from 'react';
import { Box, Typography, type SxProps, type Theme } from '@mui/material';
import { LAYOUT } from '@/lib/constants';

type PortfolioSectionProps = {
  id: string;
  prompt: string;
  title: string;
  subtitle?: string;
  subtitleMaxWidth?: number;
  borderTop?: boolean;
  borderBottom?: boolean;
  centered?: boolean;
  titleMarginBottom?: number;
  sx?: SxProps<Theme>;
  children: React.ReactNode;
};

export default function PortfolioSection({
  id,
  prompt,
  title,
  subtitle,
  subtitleMaxWidth = 640,
  borderTop = false,
  borderBottom = false,
  centered = false,
  titleMarginBottom,
  sx,
  children,
}: PortfolioSectionProps) {
  const defaultMb = subtitle ? 1 : 4;

  return (
    <Box
      component="section"
      id={id}
      sx={[
        {
          py: { xs: 6, md: 8 },
          scrollMarginTop: LAYOUT.STICKY_SCROLL_MARGIN,
          ...(borderTop && { borderTop: '1px solid', borderColor: 'divider' }),
          ...(borderBottom && { borderBottom: '1px solid', borderColor: 'divider' }),
          ...(centered && { textAlign: { xs: 'left', sm: 'center' } }),
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      <Typography
        sx={{
          fontFamily: 'var(--font-mono)',
          color: 'secondary.main',
          fontSize: '0.85rem',
          mb: 1,
        }}
      >
        {prompt}
      </Typography>
      <Typography
        variant="h2"
        sx={{
          fontSize: { xs: '1.8rem', md: centered ? '2.4rem' : '2.2rem' },
          mb: titleMarginBottom ?? defaultMb,
        }}
      >
        {title}
      </Typography>
      {subtitle && (
        <Typography
          sx={{
            color: 'text.secondary',
            fontSize: '0.92rem',
            lineHeight: 1.65,
            maxWidth: subtitleMaxWidth,
            mb: 4,
            mx: centered ? { sm: 'auto' } : undefined,
            textAlign: centered ? { xs: 'justify', sm: 'center' } : 'justify',
          }}
        >
          {subtitle}
        </Typography>
      )}
      {children}
    </Box>
  );
}
