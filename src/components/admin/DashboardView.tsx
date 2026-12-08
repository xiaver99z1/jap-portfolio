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
  Divider,
} from '@mui/material';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import CodeOutlinedIcon from '@mui/icons-material/CodeOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import PeopleOutlineOutlinedIcon from '@mui/icons-material/PeopleOutlineOutlined';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import type { PortfolioRecord } from '@/lib/portfolio';
import type { AnalyticsSummary } from '@/lib/analytics';

type DashboardViewProps = {
  record: PortfolioRecord;
  analytics: AnalyticsSummary;
};

const CATEGORY_COLORS: Record<string, string> = {
  frontend: '#1877F2',
  backend: '#FFAB00',
  database: '#8E33FF',
  'cloud & devops': '#00B8D9',
  integrations: '#FF5630',
  tooling: '#00A76F',
};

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

export default function DashboardView({ record, analytics }: DashboardViewProps) {
  const { data, updatedBy } = record;

  // Group skills by category
  const categoryEntries = Object.entries(
    data.skillsTable.reduce<Record<string, { count: number; totalProficiency: number }>>(
      (acc, skill) => {
        const key = skill.category.toLowerCase();
        if (!acc[key]) {
          acc[key] = { count: 0, totalProficiency: 0 };
        }
        acc[key].count += 1;
        acc[key].totalProficiency += skill.proficiency;
        return acc;
      },
      {}
    )
  );

  const totalSkills = data.skillsTable.length || 1;
  const maxCategoryCount = Math.max(...categoryEntries.map(([, v]) => v.count), 1);

  // Build SVG donut chart arcs
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const donutSegments = categoryEntries.reduce<
    Array<{ category: string; count: number; color: string; dashArray: string; dashOffset: number }>
  >((acc, [category, stats]) => {
    const prevLength = acc.reduce(
      (sum, item) => sum + (item.count / totalSkills) * circumference,
      0
    );
    const segmentLength = (stats.count / totalSkills) * circumference;
    acc.push({
      category,
      count: stats.count,
      color: CATEGORY_COLORS[category] ?? '#637381',
      dashArray: `${segmentLength} ${circumference - segmentLength}`,
      dashOffset: -prevLength,
    });
    return acc;
  }, []);

  const topCountry = analytics.countries[0];

  const kpiCards = [
    {
      label: 'Site Visits (30d)',
      value: analytics.totalViews.toLocaleString(),
      tag: `${analytics.todayViews} in 24h`,
      href: '/admin/analytics',
      icon: <VisibilityOutlinedIcon sx={{ fontSize: 28, color: '#0C53B7' }} />,
      bg: 'linear-gradient(135deg, rgba(208, 242, 255, 0.95) 0%, rgba(232, 246, 255, 0.75) 100%)',
      textColor: '#04297A',
      sparkColor: '#1877F2',
      sparkPoints: '2,26 16,20 30,22 44,12 58,15 76,6',
    },
    {
      label: 'Unique Visitors',
      value: analytics.uniqueVisitors.toLocaleString(),
      tag: topCountry ? `Top: ${topCountry.label}` : 'Cookieless',
      href: '/admin/analytics',
      icon: <PeopleOutlineOutlinedIcon sx={{ fontSize: 28, color: '#5119B7' }} />,
      bg: 'linear-gradient(135deg, rgba(239, 214, 255, 0.95) 0%, rgba(247, 236, 255, 0.75) 100%)',
      textColor: '#27097A',
      sparkColor: '#8E33FF',
      sparkPoints: '2,24 18,16 32,20 48,10 62,14 76,4',
    },
    {
      label: 'Work History',
      value: `${data.experience.length}`,
      tag: `${data.services.length} services`,
      href: '/admin/cms?tab=experience',
      icon: <WorkOutlineOutlinedIcon sx={{ fontSize: 28, color: '#B76E00' }} />,
      bg: 'linear-gradient(135deg, rgba(255, 245, 204, 0.95) 0%, rgba(255, 251, 235, 0.75) 100%)',
      textColor: '#7A4100',
      sparkColor: '#FFAB00',
      sparkPoints: '2,22 18,24 32,16 48,18 62,10 76,12',
    },
    {
      label: 'Skills & Stack',
      value: `${data.skillsTable.length}`,
      tag: `${categoryEntries.length} categories`,
      href: '/admin/cms?tab=skills',
      icon: <CodeOutlinedIcon sx={{ fontSize: 28, color: '#B71D18' }} />,
      bg: 'linear-gradient(135deg, rgba(255, 233, 213, 0.95) 0%, rgba(255, 245, 236, 0.75) 100%)',
      textColor: '#7A0916',
      sparkColor: '#FF5630',
      sparkPoints: '2,26 16,22 30,18 46,20 60,10 76,8',
    },
  ];

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          mb: 3.5,
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontSize: { xs: '1.5rem', sm: '1.75rem' }, mb: 0.5 }}>
            Hi, Welcome back
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Overview of your live portfolio content ({data.profile.name})
          </Typography>
        </Box>
        {updatedBy && (
          <Chip
            size="small"
            label={`Last updated by ${updatedBy}`}
            sx={{ bgcolor: '#FFFFFF', border: '1px solid rgba(145, 158, 171, 0.24)' }}
          />
        )}
      </Box>

      {/* 4 Pastel Gradient KPI Cards */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            lg: 'repeat(4, 1fr)',
          },
          gap: 3,
          mb: 3.5,
        }}
      >
        {kpiCards.map((card) => (
          <Card
            key={card.label}
            component={Link}
            href={card.href}
            sx={{
              background: card.bg,
              color: card.textColor,
              boxShadow: 'none',
              textDecoration: 'none',
              transition: 'transform 0.15s ease',
              '&:hover': { transform: 'translateY(-2px)' },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  mb: 2.5,
                }}
              >
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2.5,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: 'rgba(255, 255, 255, 0.6)',
                  }}
                >
                  {card.icon}
                </Box>
                <Typography
                  variant="caption"
                  sx={{ fontWeight: 700, opacity: 0.85, pt: 0.5 }}
                >
                  {card.tag}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, opacity: 0.8, mb: 0.5 }}>
                    {card.label}
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, lineHeight: 1.1 }}>
                    {card.value}
                  </Typography>
                </Box>
                <Sparkline color={card.sparkColor} points={card.sparkPoints} />
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Charts Row matching Minimal UI reference */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '5fr 7fr' },
          gap: 3,
          mb: 3.5,
        }}
      >
        {/* Skills Donut Breakdown */}
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 0.5 }}>
              Skills by Category
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Distribution of your {data.skillsTable.length} tracked technologies
            </Typography>

            <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
              <Box sx={{ position: 'relative', width: 180, height: 180 }}>
                <Box
                  component="svg"
                  viewBox="0 0 180 180"
                  sx={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}
                >
                  {donutSegments.map((seg) => (
                    <circle
                      key={seg.category}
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
                    {data.skillsTable.length}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Skills
                  </Typography>
                </Box>
              </Box>
            </Box>

            <Divider sx={{ my: 2.5 }} />

            <Stack
              direction="row"
              spacing={1.5}
              useFlexGap
              sx={{ flexWrap: 'wrap', justifyContent: 'center' }}
            >
              {donutSegments.map((seg) => (
                <Box key={seg.category} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Box
                    sx={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      bgcolor: seg.color,
                    }}
                  />
                  <Typography variant="caption" sx={{ color: '#1C252E', fontWeight: 500 }}>
                    {seg.category} ({seg.count})
                  </Typography>
                </Box>
              ))}
            </Stack>
          </CardContent>
        </Card>

        {/* Category Count & Proficiency Bar Chart */}
        <Card>
          <CardContent sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                mb: 3,
              }}
            >
              <Box>
                <Typography variant="h6" sx={{ mb: 0.5 }}>
                  Stack Depth by Category
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Skills count and average proficiency across categories
                </Typography>
              </Box>
              <Stack direction="row" spacing={1.5} sx={{ display: { xs: 'none', sm: 'flex' } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#0C53B7' }} />
                  <Typography variant="caption" color="text.secondary">
                    Count
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#74CAFF' }} />
                  <Typography variant="caption" color="text.secondary">
                    Avg Prof.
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
                justifyContent: 'space-around',
                gap: 2,
                pt: 2,
                pb: 1,
                borderBottom: '1px dashed rgba(145, 158, 171, 0.24)',
              }}
            >
              {categoryEntries.map(([category, stats]) => {
                const countPct = Math.max(12, Math.round((stats.count / maxCategoryCount) * 100));
                const avgProf = stats.totalProficiency / stats.count;
                const profPct = Math.round((avgProf / 5) * 100);
                const shortLabel = category.split(' ')[0];

                return (
                  <Box
                    key={category}
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      flex: 1,
                      height: '100%',
                      justifyContent: 'flex-end',
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'flex-end',
                        gap: 0.75,
                        height: 170,
                      }}
                    >
                      <Box
                        title={`${category}: ${stats.count} skills`}
                        sx={{
                          width: { xs: 14, sm: 20 },
                          height: `${countPct}%`,
                          bgcolor: '#0C53B7',
                          borderRadius: '6px 6px 0 0',
                          transition: 'height 0.25s ease',
                        }}
                      />
                      <Box
                        title={`${category}: avg ${avgProf.toFixed(1)}/5`}
                        sx={{
                          width: { xs: 14, sm: 20 },
                          height: `${profPct}%`,
                          bgcolor: '#74CAFF',
                          borderRadius: '6px 6px 0 0',
                          transition: 'height 0.25s ease',
                        }}
                      />
                    </Box>
                    <Typography
                      variant="caption"
                      noWrap
                      sx={{
                        mt: 1.25,
                        color: '#637381',
                        fontSize: '0.72rem',
                        textTransform: 'capitalize',
                      }}
                    >
                      {shortLabel}
                    </Typography>
                  </Box>
                );
              })}
            </Box>

            <Box
              sx={{
                mt: 2.5,
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 1.5,
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Ready to update your front page sections?
              </Typography>
              <Button
                component={Link}
                href="/admin/cms"
                variant="contained"
                size="small"
                endIcon={<ArrowForwardOutlinedIcon fontSize="small" />}
              >
                Open CMS Editor
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Quick Section Shortcuts */}
      <Card>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Editable Front Page Sections
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
              gap: 2,
            }}
          >
            {[
              { title: 'Hero & Profile', desc: data.profile.title, tab: 'profile' },
              {
                title: 'Services & Automation',
                desc: `${data.services.length} service cards`,
                tab: 'services',
              },
              {
                title: 'Work History',
                desc: `${data.experience.length} roles & live links`,
                tab: 'experience',
              },
              {
                title: 'Skills & Stack',
                desc: `${data.skillsTable.length} technologies`,
                tab: 'skills',
              },
              { title: 'Education', desc: data.education.school, tab: 'education' },
              { title: 'Contact CTA', desc: data.contact.heading, tab: 'contact' },
            ].map((section) => (
              <Box
                key={section.tab}
                component={Link}
                href={`/admin/cms?tab=${section.tab}`}
                sx={{
                  p: 2,
                  borderRadius: 2.5,
                  border: '1px solid rgba(145, 158, 171, 0.2)',
                  textDecoration: 'none',
                  color: 'inherit',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  transition: 'all 0.15s ease',
                  '&:hover': {
                    borderColor: '#1877F2',
                    bgcolor: 'rgba(24, 119, 242, 0.04)',
                  },
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    {section.title}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                    {section.desc}
                  </Typography>
                </Box>
                <ArrowForwardOutlinedIcon sx={{ fontSize: 18, color: '#637381', flexShrink: 0 }} />
              </Box>
            ))}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
