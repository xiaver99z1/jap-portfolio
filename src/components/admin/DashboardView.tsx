'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { Box, Card, CardContent, Typography, Stack, Button, Chip } from '@mui/material';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import PeopleOutlineOutlinedIcon from '@mui/icons-material/PeopleOutlineOutlined';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import KpiStatCard from '@/components/admin/KpiStatCard';
import DonutChartCard from '@/components/admin/DonutChartCard';
import { SKILL_CATEGORY_COLORS } from '@/lib/constants';
import type { PortfolioRecord } from '@/lib/portfolio';
import type { AnalyticsSummary } from '@/lib/analytics';

type DashboardViewProps = {
  record: PortfolioRecord;
  analytics: AnalyticsSummary;
  unreadMessages: number;
};

export default function DashboardView({
  record,
  analytics,
  unreadMessages,
}: DashboardViewProps) {
  const { data, updatedBy } = record;

  const { categoryEntries, maxCategoryCount, donutSegments } = useMemo(() => {
    const grouped = data.skillsTable.reduce<
      Record<string, { count: number; totalProficiency: number }>
    >((acc, skill) => {
      const key = skill.category.toLowerCase();
      if (!acc[key]) acc[key] = { count: 0, totalProficiency: 0 };
      acc[key].count += 1;
      acc[key].totalProficiency += skill.proficiency;
      return acc;
    }, {});

    const entries = Object.entries(grouped);
    const maxCount = Math.max(...entries.map(([, v]) => v.count), 1);
    const segments = entries.map(([category, stats]) => ({
      label: category,
      value: stats.count,
      legendText: `${category} (${stats.count})`,
      color: SKILL_CATEGORY_COLORS[category] ?? '#637381',
    }));

    return { categoryEntries: entries, maxCategoryCount: maxCount, donutSegments: segments };
  }, [data.skillsTable]);

  const topCountry = analytics.countries[0];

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
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
          gap: 3,
          mb: 3.5,
        }}
      >
        <KpiStatCard
          variant="sky"
          label="Site Visits (30d)"
          value={analytics.totalViews.toLocaleString()}
          tag={`${analytics.todayViews} in 24h`}
          href="/admin/analytics"
          icon={<VisibilityOutlinedIcon sx={{ fontSize: 28 }} />}
        />
        <KpiStatCard
          variant="lavender"
          label="Unique Visitors"
          value={analytics.uniqueVisitors.toLocaleString()}
          tag={topCountry ? `Top: ${topCountry.label}` : 'Cookieless'}
          href="/admin/analytics"
          icon={<PeopleOutlineOutlinedIcon sx={{ fontSize: 28 }} />}
        />
        <KpiStatCard
          variant="amber"
          label="Work History"
          value={`${data.experience.length}`}
          tag={`${data.services.length} services`}
          href="/admin/cms?tab=experience"
          icon={<WorkOutlineOutlinedIcon sx={{ fontSize: 28 }} />}
        />
        <KpiStatCard
          variant="coral"
          label="Unread Inquiries"
          value={unreadMessages.toLocaleString()}
          tag={unreadMessages > 0 ? 'Needs reply' : 'All caught up'}
          href="/admin/messages"
          icon={<InboxOutlinedIcon sx={{ fontSize: 28 }} />}
        />
      </Box>

      {/* Charts Row */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '5fr 7fr' },
          gap: 3,
          mb: 3.5,
        }}
      >
        <DonutChartCard
          title="Skills by Category"
          subtitle={`Distribution of your ${data.skillsTable.length} tracked technologies`}
          centerValue={data.skillsTable.length}
          centerLabel="Skills"
          segments={donutSegments}
        />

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
                    <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 0.75, height: 170 }}>
                      <Box
                        title={`${category}: ${stats.count} skills`}
                        sx={{
                          width: { xs: 14, sm: 20 },
                          height: `${countPct}%`,
                          bgcolor: '#0C53B7',
                          borderRadius: '6px 6px 0 0',
                        }}
                      />
                      <Box
                        title={`${category}: avg ${avgProf.toFixed(1)}/5`}
                        sx={{
                          width: { xs: 14, sm: 20 },
                          height: `${profPct}%`,
                          bgcolor: '#74CAFF',
                          borderRadius: '6px 6px 0 0',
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
