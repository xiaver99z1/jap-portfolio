'use client';

import Link from 'next/link';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Stack,
  Button,
  Chip,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Divider,
  Alert,
} from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import PeopleOutlineOutlinedIcon from '@mui/icons-material/PeopleOutlineOutlined';
import PublicOutlinedIcon from '@mui/icons-material/PublicOutlined';
import LanguageOutlinedIcon from '@mui/icons-material/LanguageOutlined';
import DevicesOutlinedIcon from '@mui/icons-material/DevicesOutlined';
import type { AnalyticsRange, AnalyticsSummary, BreakdownRow } from '@/lib/analytics';

const DONUT_COLORS = ['#1877F2', '#FFAB00', '#5E35B1', '#FF5630', '#00A76F', '#00B8D9', '#637381'];

const RANGE_OPTIONS: Array<{ value: AnalyticsRange; label: string }> = [
  { value: '7d', label: '7 Days' },
  { value: '30d', label: '30 Days' },
  { value: '90d', label: '90 Days' },
  { value: 'all', label: 'All Time' },
];

function Sparkline({ color, points }: { color: string; points: string }) {
  return (
    <Box
      component="svg"
      viewBox="0 0 80 32"
      sx={{ width: 72, height: 28, overflow: 'visible', flexShrink: 0 }}
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </Box>
  );
}

function BreakdownList({
  rows,
  emptyLabel,
  barColor = '#1877F2',
}: {
  rows: BreakdownRow[];
  emptyLabel: string;
  barColor?: string;
}) {
  if (rows.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
        {emptyLabel}
      </Typography>
    );
  }

  return (
    <Stack spacing={1.75}>
      {rows.map((row) => (
        <Box key={`${row.label}-${row.sublabel ?? ''}`}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 0.5 }}>
            <Typography variant="body2" sx={{ fontWeight: 500, color: '#1C252E' }} noWrap>
              {row.label}
              {row.sublabel && row.sublabel !== row.label && (
                <Box component="span" sx={{ color: '#637381', fontWeight: 400, ml: 0.75, fontSize: '0.78rem' }}>
                  {row.sublabel}
                </Box>
              )}
            </Typography>
            <Typography
              variant="caption"
              sx={{ fontFamily: 'var(--font-mono)', color: '#637381', flexShrink: 0, ml: 1 }}
            >
              {row.count} ({row.percentage}%)
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={Math.max(4, row.percentage)}
            sx={{
              height: 6,
              borderRadius: 3,
              bgcolor: '#EEF2F6',
              '& .MuiLinearProgress-bar': {
                borderRadius: 3,
                bgcolor: barColor,
              },
            }}
          />
        </Box>
      ))}
    </Stack>
  );
}

export default function AnalyticsView({ summary }: { summary: AnalyticsSummary }) {
  const topCountry = summary.countries[0];
  const topReferrer = summary.referrers[0];

  const maxDaily = Math.max(
    ...summary.dailySeries.map((p) => Math.max(p.views, p.visitors)),
    1
  );

  // Donut chart for countries
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const totalCountryViews = summary.countries.reduce((s, r) => s + r.count, 0) || 1;
  const countrySegments = summary.countries.slice(0, 6).reduce<
    Array<{
      label: string;
      count: number;
      percentage: number;
      color: string;
      dashArray: string;
      dashOffset: number;
    }>
  >((acc, row, index) => {
    const prevLen = acc.reduce(
      (sum, item) => sum + (item.count / totalCountryViews) * circumference,
      0
    );
    const segLen = (row.count / totalCountryViews) * circumference;
    acc.push({
      label: row.label,
      count: row.count,
      percentage: row.percentage,
      color: DONUT_COLORS[index % DONUT_COLORS.length],
      dashArray: `${segLen} ${circumference - segLen}`,
      dashOffset: -prevLen,
    });
    return acc;
  }, []);

  const kpiCards = [
    {
      label: 'Total Visits',
      value: summary.totalViews.toLocaleString(),
      tag: `${summary.todayViews} in 24h`,
      icon: <VisibilityOutlinedIcon sx={{ fontSize: 26, color: '#0C53B7' }} />,
      bg: 'linear-gradient(135deg, rgba(208, 242, 255, 0.95) 0%, rgba(232, 246, 255, 0.75) 100%)',
      textColor: '#04297A',
      sparkColor: '#1877F2',
      sparkPoints: '2,26 16,20 30,22 44,12 58,15 76,6',
    },
    {
      label: 'Unique Visitors',
      value: summary.uniqueVisitors.toLocaleString(),
      tag: 'Cookieless',
      icon: <PeopleOutlineOutlinedIcon sx={{ fontSize: 26, color: '#5119B7' }} />,
      bg: 'linear-gradient(135deg, rgba(239, 214, 255, 0.95) 0%, rgba(247, 236, 255, 0.75) 100%)',
      textColor: '#27097A',
      sparkColor: '#8E33FF',
      sparkPoints: '2,24 18,18 32,20 48,11 62,13 76,5',
    },
    {
      label: 'Top Location',
      value: topCountry ? topCountry.label : '—',
      tag: topCountry ? `${topCountry.percentage}% of visits` : 'No data yet',
      icon: <PublicOutlinedIcon sx={{ fontSize: 26, color: '#B76E00' }} />,
      bg: 'linear-gradient(135deg, rgba(255, 245, 204, 0.95) 0%, rgba(255, 251, 235, 0.75) 100%)',
      textColor: '#7A4100',
      sparkColor: '#FFAB00',
      sparkPoints: '2,22 18,24 32,16 48,18 62,10 76,12',
    },
    {
      label: 'Top Source',
      value: topReferrer ? topReferrer.label : 'Direct',
      tag: topReferrer ? `${topReferrer.count} visits` : 'No data yet',
      icon: <LanguageOutlinedIcon sx={{ fontSize: 26, color: '#B71D18' }} />,
      bg: 'linear-gradient(135deg, rgba(255, 233, 213, 0.95) 0%, rgba(255, 245, 236, 0.75) 100%)',
      textColor: '#7A0916',
      sparkColor: '#FF5630',
      sparkPoints: '2,26 16,22 30,18 46,20 60,10 76,8',
    },
  ];

  return (
    <Box>
      {/* Header + Range Switcher */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontSize: { xs: '1.5rem', sm: '1.75rem' }, mb: 0.5 }}>
            Website Analytics
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Privacy-first, cookieless visit tracking stored in Neon PostgreSQL (bots &amp; /admin
            excluded)
          </Typography>
        </Box>

        <Stack direction="row" spacing={0.75} sx={{ bgcolor: '#FFFFFF', p: 0.5, borderRadius: 2.5, border: '1px solid #EEF2F6' }}>
          {RANGE_OPTIONS.map((opt) => {
            const active = summary.range === opt.value;
            return (
              <Button
                key={opt.value}
                component={Link}
                href={`/admin/analytics?range=${opt.value}`}
                size="small"
                sx={{
                  px: 1.75,
                  py: 0.6,
                  borderRadius: 2,
                  fontSize: '0.8rem',
                  bgcolor: active ? '#EDE7F6' : 'transparent',
                  color: active ? '#5E35B1' : '#637381',
                  fontWeight: active ? 700 : 500,
                  '&:hover': { bgcolor: active ? '#EDE7F6' : '#F4F6F8' },
                }}
              >
                {opt.label}
              </Button>
            );
          })}
        </Stack>
      </Box>

      {/* 4 Pastel KPI Cards */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            lg: 'repeat(4, 1fr)',
          },
          gap: 3,
          mb: 3,
        }}
      >
        {kpiCards.map((card) => (
          <Card
            key={card.label}
            sx={{
              background: card.bg,
              color: card.textColor,
              boxShadow: 'none',
            }}
          >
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
                  }}
                >
                  {card.icon}
                </Box>
                <Typography variant="caption" sx={{ fontWeight: 700, opacity: 0.85, pt: 0.5 }}>
                  {card.tag}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 1 }}>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, opacity: 0.8, mb: 0.5 }}>
                    {card.label}
                  </Typography>
                  <Typography variant="h4" noWrap sx={{ fontWeight: 700, lineHeight: 1.15, fontSize: '1.65rem' }}>
                    {card.value}
                  </Typography>
                </Box>
                <Sparkline color={card.sparkColor} points={card.sparkPoints} />
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Main Charts Row: Visits by Country + Website Visits Over Time */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '5fr 7fr' },
          gap: 3,
          mb: 3,
        }}
      >
        {/* Current Visits by Country (Donut) */}
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 0.5 }}>
              Current visits by location
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
              Detected automatically from edge CDN headers (zero latency, no IP stored)
            </Typography>

            {countrySegments.length > 0 ? (
              <>
                <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
                  <Box sx={{ position: 'relative', width: 180, height: 180 }}>
                    <Box
                      component="svg"
                      viewBox="0 0 180 180"
                      sx={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}
                    >
                      {countrySegments.map((seg) => (
                        <circle
                          key={seg.label}
                          cx="90"
                          cy="90"
                          r={radius}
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
                        {summary.countries.length}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Regions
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
                  {countrySegments.map((seg) => (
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
                        {seg.label} ({seg.percentage}%)
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </>
            ) : (
              <Box sx={{ py: 6, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  No visits recorded yet. Open your live portfolio page to see visits appear here!
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Website Visits Over Time (Bar Chart) */}
        <Card>
          <CardContent sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                mb: 2.5,
              }}
            >
              <Box>
                <Typography variant="h6" sx={{ mb: 0.5 }}>
                  Website visits
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Daily page views vs unique visitors (UTC)
                </Typography>
              </Box>
              <Stack direction="row" spacing={1.5}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#0C53B7' }} />
                  <Typography variant="caption" color="text.secondary">
                    Views
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#74CAFF' }} />
                  <Typography variant="caption" color="text.secondary">
                    Unique
                  </Typography>
                </Box>
              </Stack>
            </Box>

            <Box
              sx={{
                flex: 1,
                minHeight: 220,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                gap: { xs: 0.5, sm: 1 },
                pt: 2,
                pb: 1,
                borderBottom: '1px dashed rgba(145, 158, 171, 0.24)',
                overflowX: 'auto',
              }}
            >
              {summary.dailySeries.map((pt, idx) => {
                const viewPct = pt.views > 0 ? Math.max(8, Math.round((pt.views / maxDaily) * 100)) : 2;
                const visPct =
                  pt.visitors > 0 ? Math.max(8, Math.round((pt.visitors / maxDaily) * 100)) : 2;
                const showLabel =
                  summary.dailySeries.length <= 14 || idx % 3 === 0 || idx === summary.dailySeries.length - 1;

                return (
                  <Box
                    key={pt.day}
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      flex: 1,
                      minWidth: 22,
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'flex-end',
                        gap: 0.4,
                        height: 175,
                      }}
                    >
                      <Box
                        title={`${pt.label}: ${pt.views} views`}
                        sx={{
                          width: { xs: 7, sm: 11 },
                          height: `${viewPct}%`,
                          bgcolor: pt.views > 0 ? '#0C53B7' : '#E5EAF2',
                          borderRadius: '4px 4px 0 0',
                        }}
                      />
                      <Box
                        title={`${pt.label}: ${pt.visitors} unique visitors`}
                        sx={{
                          width: { xs: 7, sm: 11 },
                          height: `${visPct}%`,
                          bgcolor: pt.visitors > 0 ? '#74CAFF' : '#EEF2F6',
                          borderRadius: '4px 4px 0 0',
                        }}
                      />
                    </Box>
                    <Typography
                      variant="caption"
                      sx={{
                        mt: 1,
                        fontSize: '0.68rem',
                        color: '#637381',
                        whiteSpace: 'nowrap',
                        visibility: showLabel ? 'visible' : 'hidden',
                      }}
                    >
                      {pt.label}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Secondary Breakdowns: Countries/Cities, Referrers, Devices */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
          gap: 3,
          mb: 3,
        }}
      >
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Top Countries &amp; Cities
            </Typography>
            <BreakdownList
              rows={summary.cities.length > 0 ? summary.cities : summary.countries}
              emptyLabel="Location breakdown will appear once visitors arrive."
              barColor="#5E35B1"
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Traffic Sources (Referrers)
            </Typography>
            <BreakdownList
              rows={summary.referrers}
              emptyLabel="No referrer data yet."
              barColor="#1877F2"
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <DevicesOutlinedIcon sx={{ fontSize: 20, color: '#00A76F' }} />
              <Typography variant="h6">Devices &amp; Browsers</Typography>
            </Box>
            <BreakdownList
              rows={summary.devices}
              emptyLabel="No device data yet."
              barColor="#00A76F"
            />
            {summary.browsers.length > 0 && (
              <>
                <Divider sx={{ my: 2 }} />
                <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: 'wrap' }}>
                  {summary.browsers.map((b) => (
                    <Chip
                      key={b.label}
                      size="small"
                      label={`${b.label} · ${b.percentage}%`}
                      sx={{ bgcolor: '#F4F6F8', color: '#1C252E' }}
                    />
                  ))}
                </Stack>
              </>
            )}
          </CardContent>
        </Card>
      </Box>

      {/* Recent Visits Table */}
      <Card sx={{ mb: 2.5 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 0.5 }}>
            Recent Visits
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            Latest 20 non-bot page views (IP addresses are never stored)
          </Typography>

          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600, color: '#637381' }}>Time</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#637381' }}>Location</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#637381' }}>Source</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#637381' }}>Device</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#637381' }}>Browser</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#637381' }}>Path</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {summary.recentVisits.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4, color: '#637381' }}>
                      No visits recorded yet. Visit your home page (<code>/</code>) and refresh this
                      page!
                    </TableCell>
                  </TableRow>
                ) : (
                  summary.recentVisits.map((visit) => (
                    <TableRow key={visit.id} hover>
                      <TableCell sx={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                        {new Date(visit.createdAt).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        {visit.city ? `${visit.city}, ` : ''}
                        <strong>{visit.countryName}</strong>
                      </TableCell>
                      <TableCell>{visit.referrerHost}</TableCell>
                      <TableCell>{visit.deviceType}</TableCell>
                      <TableCell>{visit.browser}</TableCell>
                      <TableCell sx={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                        {visit.path}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Alert severity="info" sx={{ borderRadius: 2.5 }}>
        <strong>Best-practice note:</strong> In production on Vercel or Cloudflare, country &amp;
        city headers (<code>x-vercel-ip-country</code>, <code>x-vercel-ip-city</code>,{' '}
        <code>cf-ipcountry</code>) populate automatically with zero third-party API calls. On{' '}
        <code>localhost</code>, visits appear as <strong>Local Dev</strong>.
      </Alert>
    </Box>
  );
}
