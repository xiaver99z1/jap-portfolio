'use client';

import { Box, Typography } from '@mui/material';

type BrandLogoProps = {
  size?: number;
  showWordmark?: boolean;
  subtitle?: string;
  tone?: 'dark' | 'light';
};

export default function BrandLogo({
  size = 36,
  showWordmark = true,
  subtitle,
  tone = 'dark',
}: BrandLogoProps) {
  const titleColor = tone === 'light' ? '#1C252E' : '#E7ECF3';
  const subColor = tone === 'light' ? '#637381' : '#8B98AF';

  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25 }}>
      <Box
        component="svg"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        sx={{ width: size, height: size, flexShrink: 0, display: 'block' }}
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="14"
          fill="#0B1220"
          stroke="#D9A441"
          strokeOpacity="0.45"
          strokeWidth="2.5"
        />
        <path
          d="M20 22L11 32L20 42"
          stroke="#4FD1C5"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M30 18H40"
          stroke="#D9A441"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M35.5 18V37.5C35.5 42.5 32.3 45.5 28 45.5C26 45.5 24.4 44.7 23.5 43.6"
          stroke="#D9A441"
          strokeWidth="5.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M44 22L53 32L44 42"
          stroke="#4FD1C5"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Box>
      {showWordmark && (
        <Box sx={{ lineHeight: 1.1 }}>
          <Typography
            component="span"
            sx={{
              display: 'block',
              fontFamily: 'var(--font-display), sans-serif',
              fontWeight: 700,
              fontSize: size >= 36 ? '1rem' : '0.92rem',
              letterSpacing: '-0.02em',
              color: titleColor,
            }}
          >
            JAP<Box component="span" sx={{ color: '#D9A441' }}>.</Box>dev
          </Typography>
          {subtitle && (
            <Typography
              component="span"
              sx={{
                display: 'block',
                fontFamily: 'var(--font-mono), monospace',
                fontSize: '0.68rem',
                color: subColor,
                mt: 0.15,
              }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>
      )}
    </Box>
  );
}
