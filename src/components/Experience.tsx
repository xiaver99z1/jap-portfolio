'use client';

import { Box, Typography, Stack, Chip, Link as MLink } from '@mui/material';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { experience as defaultExperience, type ExperienceEntry } from '@/data/resume';

export default function Experience({
  experience = defaultExperience,
}: {
  experience?: ExperienceEntry[];
}) {
  return (
    <Box component="section" id="experience" sx={{ py: { xs: 6, md: 8 }, scrollMarginTop: '76px' }}>
      <Typography
        sx={{
          fontFamily: 'var(--font-mono)',
          color: 'secondary.main',
          fontSize: '0.85rem',
          mb: 1,
        }}
      >
        {'> git log --author="jap" --stat'}
      </Typography>
      <Typography variant="h2" sx={{ fontSize: { xs: '1.8rem', md: '2.2rem' }, mb: 5 }}>
        Work History
      </Typography>

      <Box sx={{ position: 'relative' }}>
        {/* the log rail */}
        <Box
          sx={{
            position: 'absolute',
            left: 7,
            top: 8,
            bottom: 8,
            width: '1px',
            bgcolor: 'divider',
            display: { xs: 'none', sm: 'block' },
          }}
        />

        <Stack spacing={5}>
          {experience.map((job) => (
            <Box key={job.id} sx={{ position: 'relative', pl: { xs: 0, sm: 4 } }}>
              {/* commit dot */}
              <Box
                sx={{
                  position: 'absolute',
                  left: 0,
                  top: 6,
                  width: 15,
                  height: 15,
                  borderRadius: '50%',
                  bgcolor: 'background.default',
                  border: '2px solid',
                  borderColor: 'primary.main',
                  display: { xs: 'none', sm: 'block' },
                }}
              />

              <Typography
                sx={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.78rem',
                  color: 'text.secondary',
                  mb: 0.5,
                }}
              >
                {job.period}
              </Typography>

              <Typography variant="h4" sx={{ fontSize: '1.25rem', mb: 0.25 }}>
                {job.role}
              </Typography>
              <Typography sx={{ color: 'primary.main', fontWeight: 600, mb: 0.5 }}>
                {job.company}
              </Typography>
              <Stack
                direction="row"
                spacing={1.5}
                useFlexGap
                sx={{ flexWrap: 'wrap', alignItems: 'center', mb: 1.5 }}
              >
                <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem', fontStyle: 'italic' }}>
                  {job.project}
                </Typography>
                {job.url && (
                  <MLink
                    href={job.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    underline="hover"
                    color="secondary"
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.5,
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.8rem',
                    }}
                  >
                    {job.url.replace(/^https?:\/\//, '')}
                    <OpenInNewIcon sx={{ fontSize: 14 }} />
                  </MLink>
                )}
              </Stack>

              <Typography sx={{ color: 'text.secondary', mb: 1.5, lineHeight: 1.7, textAlign: 'justify' }}>
                {job.summary}
              </Typography>

              <Stack component="ul" spacing={0.75} sx={{ pl: 2.5, m: 0, mb: 2 }}>
                {job.highlights.map((h, i) => (
                  <Typography component="li" key={i} sx={{ color: 'text.primary', fontSize: '0.92rem', lineHeight: 1.6 }}>
                    {h}
                  </Typography>
                ))}
              </Stack>

              <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                {job.stack.map((tech) => (
                  <Chip
                    key={tech}
                    label={tech}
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
        </Stack>
      </Box>
    </Box>
  );
}
