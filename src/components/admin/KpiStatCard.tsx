'use client';

import * as React from 'react';
import Link from 'next/link';
import { Box, Card, CardContent, Typography } from '@mui/material';
import { KPI_CARD_VARIANTS, type KpiCardVariant } from '@/lib/constants';

type KpiStatCardProps = {
  variant: KpiCardVariant;
  label: string;
  value: string;
  tag: string;
  icon: React.ReactNode;
  href?: string;
};

export default function KpiStatCard({
  variant,
  label,
  value,
  tag,
  icon,
  href,
}: KpiStatCardProps) {
  const palette = KPI_CARD_VARIANTS[variant];

  const cardBody = (
    <CardContent sx={{ p: 3 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          mb: 2.25,
        }}
      >
        <Box
          sx={{
            width: 46,
            height: 46,
            borderRadius: 2.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'rgba(255, 255, 255, 0.65)',
            color: palette.iconColor,
          }}
        >
          {icon}
        </Box>
        <Typography variant="caption" sx={{ fontWeight: 700, opacity: 0.85, pt: 0.5 }}>
          {tag}
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 1 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" sx={{ fontWeight: 600, opacity: 0.8, mb: 0.5 }}>
            {label}
          </Typography>
          <Typography
            variant="h4"
            noWrap
            sx={{ fontWeight: 700, lineHeight: 1.15, fontSize: '1.65rem' }}
          >
            {value}
          </Typography>
        </Box>
        <Box
          component="svg"
          viewBox="0 0 80 32"
          sx={{ width: 72, height: 28, overflow: 'visible', flexShrink: 0 }}
          aria-hidden="true"
        >
          <polyline
            fill="none"
            stroke={palette.sparkColor}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={palette.sparkPoints}
          />
        </Box>
      </Box>
    </CardContent>
  );

  if (href) {
    return (
      <Card
        component={Link}
        href={href}
        sx={{
          background: palette.bg,
          color: palette.textColor,
          boxShadow: 'none',
          textDecoration: 'none',
          transition: 'transform 0.15s ease',
          '&:hover': { transform: 'translateY(-2px)' },
        }}
      >
        {cardBody}
      </Card>
    );
  }

  return (
    <Card
      sx={{
        background: palette.bg,
        color: palette.textColor,
        boxShadow: 'none',
      }}
    >
      {cardBody}
    </Card>
  );
}
