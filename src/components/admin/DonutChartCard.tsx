'use client';

import * as React from 'react';
import { Box, Card, CardContent, Typography, Stack, Divider } from '@mui/material';

export type DonutSegmentInput = {
  label: string;
  value: number;
  legendText: string;
  color: string;
};

type DonutChartCardProps = {
  title: string;
  subtitle: string;
  centerValue: string | number;
  centerLabel: string;
  segments: DonutSegmentInput[];
  emptyMessage?: string;
};

const RADIUS = 64;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function DonutChartCard({
  title,
  subtitle,
  centerValue,
  centerLabel,
  segments,
  emptyMessage = 'No data available yet.',
}: DonutChartCardProps) {
  const computed = React.useMemo(() => {
    const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
    return segments.reduce<
      Array<DonutSegmentInput & { dashArray: string; dashOffset: number; _nextOffset: number }>
    >((acc, seg) => {
      const startOffset = acc.length > 0 ? acc[acc.length - 1]._nextOffset : 0;
      const length = (seg.value / total) * CIRCUMFERENCE;
      acc.push({
        ...seg,
        dashArray: `${length} ${CIRCUMFERENCE - length}`,
        dashOffset: -startOffset,
        _nextOffset: startOffset + length,
      });
      return acc;
    }, []);
  }, [segments]);

  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 0.5 }}>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
          {subtitle}
        </Typography>

        {computed.length > 0 ? (
          <>
            <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
              <Box sx={{ position: 'relative', width: 180, height: 180 }}>
                <Box
                  component="svg"
                  viewBox="0 0 180 180"
                  sx={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}
                >
                  {computed.map((seg) => (
                    <circle
                      key={seg.label}
                      cx="90"
                      cy="90"
                      r={RADIUS}
                      fill="transparent"
                      stroke={seg.color}
                      strokeWidth="24"
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                    />
                  ))}
                </Box>
                <Box
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Typography variant="h4" sx={{ fontWeight: 700, lineHeight: 1 }}>
                    {centerValue}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {centerLabel}
                  </Typography>
                </Box>
              </Box>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Stack
              direction="row"
              spacing={1.5}
              useFlexGap
              sx={{ flexWrap: 'wrap', justifyContent: 'center' }}
            >
              {computed.map((seg) => (
                <Box key={seg.label} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Box
                    sx={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      bgcolor: seg.color,
                    }}
                  />
                  <Typography variant="caption" sx={{ color: '#1C252E', fontWeight: 500 }}>
                    {seg.legendText}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </>
        ) : (
          <Box sx={{ py: 6, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              {emptyMessage}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
