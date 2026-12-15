'use client';

import { Typography, Stack, Button } from '@mui/material';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PortfolioSection from './PortfolioSection';
import ContactForm from './ContactForm';
import {
  profile as defaultProfile,
  contactSection as defaultContact,
  type ProfileData,
  type ContactSectionData,
} from '@/data/resume';

export default function Contact({
  profile = defaultProfile,
  contact = defaultContact,
}: {
  profile?: ProfileData;
  contact?: ContactSectionData;
}) {
  return (
    <PortfolioSection
      id="contact"
      prompt="> echo 'let's build something'"
      title={contact.heading}
      subtitle={contact.description}
      subtitleMaxWidth={560}
      titleMarginBottom={2}
      borderTop
      centered
      sx={{ py: { xs: 8, md: 10 } }}
    >
      <ContactForm />

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{ justifyContent: 'center', alignItems: 'center', mb: 5 }}
      >
        <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem' }}>
          Or email me directly:
        </Typography>
        <Button
          variant="outlined"
          color="secondary"
          size="small"
          startIcon={<EmailOutlinedIcon />}
          href={`mailto:${profile.email}`}
        >
          {profile.email}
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
    </PortfolioSection>
  );
}
