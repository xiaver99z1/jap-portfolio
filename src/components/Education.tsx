'use client';

import { Box, Typography, Stack } from '@mui/material';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import { education as defaultEducation, type EducationData } from '@/data/resume';

export default function Education({
  education = defaultEducation,
}: {
  education?: EducationData;
}) {
  return (
    <Box
      component="section"
      id="education"
      sx={{
        py: { xs: 6, md: 8 },
        borderTop: '1px solid',
        borderColor: 'divider',
        scrollMarginTop: '76px',
      }}
    >
      <Typography
        sx={{ fontFamily: 'var(--font-mono)', color: 'secondary.main', fontSize: '0.85rem', mb: 1 }}
      >
        {'> cat education.log'}
      </Typography>
      <Typography variant="h2" sx={{ fontSize: { xs: '1.8rem', md: '2.2rem' }, mb: 4 }}>
        Education
      </Typography>

      <Stack
        direction="row"
        spacing={2.5}
        sx={{
          alignItems: 'flex-start',
          p: 3,
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <SchoolOutlinedIcon sx={{ color: 'primary.main', fontSize: 28, mt: 0.5 }} />
        <Box>
          <Typography variant="h4" sx={{ fontSize: '1.15rem', mb: 0.5 }}>
            {education.school}
          </Typography>
          <Typography sx={{ color: 'text.secondary', mb: 0.5 }}>{education.degree}</Typography>
          <Typography
            sx={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'text.secondary' }}
          >
            {education.location} · {education.year}
          </Typography>
        </Box>
      </Stack>
    </Box>
  );
}
