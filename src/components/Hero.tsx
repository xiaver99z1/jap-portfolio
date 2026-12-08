'use client';

import { Box, Typography, Stack, Button, Link as MLink } from '@mui/material';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import CallOutlinedIcon from '@mui/icons-material/CallOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import { profile as defaultProfile, type ProfileData } from '@/data/resume';

export default function Hero({ profile = defaultProfile }: { profile?: ProfileData }) {
  return (
    <Box
      component="section"
      sx={{
        pt: { xs: 7, md: 10 },
        pb: { xs: 6, md: 8 },
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Typography
        sx={{
          fontFamily: 'var(--font-mono)',
          color: 'secondary.main',
          fontSize: '0.85rem',
          letterSpacing: '0.02em',
          mb: 2,
        }}
      >
        {'> whoami --role=fullstack_developer'}
      </Typography>

      <Typography
        variant="h1"
        sx={{
          fontSize: { xs: '2.4rem', sm: '3.2rem', md: '3.8rem' },
          lineHeight: 1.05,
          mb: 2,
        }}
      >
        {profile.name}
      </Typography>

      <Typography
        variant="h5"
        sx={{
          color: 'primary.main',
          fontWeight: 600,
          mb: 3,
        }}
      >
        {profile.title}
      </Typography>

      <Typography
        sx={{
          color: 'text.secondary',
          maxWidth: 640,
          fontSize: '1.05rem',
          lineHeight: 1.7,
          mb: 4,
        }}
      >
        {profile.summary}
      </Typography>

      <Stack direction="row" spacing={1.5} useFlexGap sx={{ flexWrap: 'wrap', mb: 4 }}>
        <Button
          variant="contained"
          color="primary"
          startIcon={<EmailOutlinedIcon />}
          href={`mailto:${profile.email}`}
        >
          Email me
        </Button>
        <Button variant="outlined" color="secondary" href="#experience">
          View work history
        </Button>
      </Stack>

      <Stack
        direction="row"
        spacing={3}
        useFlexGap
        sx={{
          flexWrap: 'wrap',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.82rem',
          color: 'text.secondary',
        }}
      >
        <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
          <PlaceOutlinedIcon sx={{ fontSize: 16 }} />
          <span>{profile.location}</span>
        </Stack>
        <MLink
          href={`mailto:${profile.email}`}
          underline="hover"
          color="inherit"
          sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}
        >
          <EmailOutlinedIcon sx={{ fontSize: 16 }} />
          {profile.email}
        </MLink>
        <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
          <CallOutlinedIcon sx={{ fontSize: 16 }} />
          <span>{profile.phone}</span>
        </Stack>
      </Stack>
    </Box>
  );
}
