'use client';

import { Box, Typography, Stack } from '@mui/material';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import PortfolioSection from './PortfolioSection';
import { education as defaultEducation, type EducationData } from '@/data/resume';

export default function Education({
  education = defaultEducation,
}: {
  education?: EducationData;
}) {
  return (
    <PortfolioSection
      id="education"
      prompt="> cat education.log"
      title="Education"
      borderTop
    >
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
    </PortfolioSection>
  );
}
