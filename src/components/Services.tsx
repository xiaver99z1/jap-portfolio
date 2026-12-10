'use client';

import { Box, Typography, Stack, Chip } from '@mui/material';
import AutoModeOutlinedIcon from '@mui/icons-material/AutoModeOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import CodeOutlinedIcon from '@mui/icons-material/CodeOutlined';
import { services as defaultServices, type ServiceItem } from '@/data/resume';

const iconMap: Record<string, React.ReactNode> = {
  'business-automation': <AutoModeOutlinedIcon sx={{ color: 'primary.main', fontSize: 24 }} />,
  'booking-ecommerce': <StorefrontOutlinedIcon sx={{ color: 'primary.main', fontSize: 24 }} />,
  'fullstack-systems': <CodeOutlinedIcon sx={{ color: 'primary.main', fontSize: 24 }} />,
};

export default function Services({ services = defaultServices }: { services?: ServiceItem[] }) {
  return (
    <Box
      component="section"
      id="services"
      sx={{
        py: { xs: 6, md: 8 },
        borderBottom: '1px solid',
        borderColor: 'divider',
        scrollMarginTop: '76px',
      }}
    >
      <Typography
        sx={{
          fontFamily: 'var(--font-mono)',
          color: 'secondary.main',
          fontSize: '0.85rem',
          mb: 1,
        }}
      >
        {'> ls -la ./services'}
      </Typography>
      <Typography variant="h2" sx={{ fontSize: { xs: '1.8rem', md: '2.2rem' }, mb: 1 }}>
        Open for Projects &amp; Automation
      </Typography>
      <Typography
        sx={{
          color: 'text.secondary',
          fontSize: '0.95rem',
          textAlign: 'justify',
          mb: 4,
          maxWidth: 640,
        }}
      >
        Need to automate a manual workflow or build a custom system for your business? I partner
        with teams and business owners to ship practical, production-ready web software.
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
          gap: 2.5,
        }}
      >
        {services.map((service) => (
          <Box
            key={service.id}
            sx={{
              p: 3,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Box>
              <Box sx={{ mb: 1.5 }}>
                {iconMap[service.id] ?? (
                  <AutoModeOutlinedIcon sx={{ color: 'primary.main', fontSize: 24 }} />
                )}
              </Box>
              <Typography variant="h4" sx={{ fontSize: '1.1rem', mb: 1 }}>
                {service.title}
              </Typography>
              <Typography
                sx={{
                  color: 'text.secondary',
                  fontSize: '0.9rem',
                  lineHeight: 1.65,
                  textAlign: 'justify',
                }}
              >
                {service.description}
              </Typography>
            </Box>

            <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: 'wrap' }}>
              {service.examples.map((item) => (
                <Chip
                  key={item}
                  label={item}
                  size="small"
                  variant="outlined"
                  sx={{
                    borderColor: 'divider',
                    color: 'secondary.main',
                  }}
                />
              ))}
            </Stack>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
