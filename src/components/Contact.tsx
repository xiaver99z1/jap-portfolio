'use client';

import { Box, Typography, Stack, Button } from '@mui/material';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import CallOutlinedIcon from '@mui/icons-material/CallOutlined';
import { profile } from '@/data/resume';

export default function Contact() {
  return (
    <Box
      component="section"
      id="contact"
      sx={{
        py: { xs: 8, md: 10 },
        borderTop: '1px solid',
        borderColor: 'divider',
        textAlign: { xs: 'left', sm: 'center' },
      }}
    >
      <Typography
        sx={{ fontFamily: 'var(--font-mono)', color: 'secondary.main', fontSize: '0.85rem', mb: 1 }}
      >
        {"> echo 'let's build something'"}
      </Typography>
      <Typography variant="h2" sx={{ fontSize: { xs: '1.8rem', md: '2.4rem' }, mb: 2 }}>
        Open to new opportunities
      </Typography>
      <Typography sx={{ color: 'text.secondary', mb: 4, maxWidth: 560, mx: { sm: 'auto' } }}>
        Currently freelancing and open to full-time roles, contracts, and custom business
        automation projects (payroll systems, attendance tracking, booking platforms, and
        internal tools). Reach out directly — I usually reply within a day.
      </Typography>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{ justifyContent: { sm: 'center' }, mb: 6 }}
      >
        <Button
          variant="contained"
          color="primary"
          startIcon={<EmailOutlinedIcon />}
          href={`mailto:${profile.email}`}
        >
          {profile.email}
        </Button>
        <Button
          variant="outlined"
          color="secondary"
          startIcon={<CallOutlinedIcon />}
          href={`tel:${profile.phone.replace(/\s/g, '')}`}
        >
          {profile.phone}
        </Button>
      </Stack>

      <Typography
        sx={{
          fontFamily: 'var(--font-mono)',
          fontSize: '0.75rem',
          color: 'text.secondary',
          opacity: 0.6,
        }}
      >
        © {new Date().getFullYear()} {profile.name} — built with Next.js &amp; Material UI
      </Typography>
    </Box>
  );
}
