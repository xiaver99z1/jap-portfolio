'use client';

import Image from 'next/image';
import { Box, Typography, Stack, Button, Link as MLink } from '@mui/material';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import { profile as defaultProfile, type ProfileData } from '@/data/resume';

export default function Hero({ profile = defaultProfile }: { profile?: ProfileData }) {
  const avatarSrc = profile.avatarUrl?.trim() || '/profile.jpg';
  const isLocalImage = avatarSrc.startsWith('/');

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
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column-reverse', md: 'row' },
          alignItems: { xs: 'flex-start', md: 'center' },
          justifyContent: 'space-between',
          gap: { xs: 4, md: 6 },
        }}
      >
        {/* Left: Intro & Actions */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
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
              fontSize: { xs: '2.3rem', sm: '3rem', md: '3.4rem' },
              lineHeight: 1.05,
              mb: 1.75,
            }}
          >
            {profile.name}
          </Typography>

          <Typography
            variant="h5"
            sx={{
              color: 'primary.main',
              fontWeight: 600,
              mb: 2.5,
            }}
          >
            {profile.title}
          </Typography>

          <Typography
            sx={{
              color: 'text.secondary',
              maxWidth: 600,
              fontSize: '1.02rem',
              lineHeight: 1.7,
              textAlign: 'justify',
              mb: 4,
            }}
          >
            {profile.summary}
          </Typography>

          <Stack direction="row" spacing={1.5} useFlexGap sx={{ flexWrap: 'wrap', mb: 3.5 }}>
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
          </Stack>
        </Box>

        {/* Right: Professional CV Portrait */}
        <Box
          sx={{
            position: 'relative',
            flexShrink: 0,
            alignSelf: 'center',
            mx: { xs: 'auto', md: 0 },
          }}
        >
          <Box
            sx={{
              position: 'relative',
              width: { xs: 168, sm: 184, md: 224 },
              height: { xs: 168, sm: 184, md: 224 },
              borderRadius: 3,
              overflow: 'hidden',
              border: '2px solid',
              borderColor: 'rgba(217, 164, 65, 0.45)',
              bgcolor: 'background.paper',
              boxShadow: '0 20px 45px rgba(0, 0, 0, 0.45), 0 0 0 6px rgba(79, 209, 197, 0.06)',
            }}
          >
            {isLocalImage ? (
              <Image
                src={avatarSrc}
                alt={profile.name}
                fill
                priority
                quality={85}
                sizes="(max-width: 600px) 168px, (max-width: 900px) 184px, 224px"
                style={{ objectFit: 'cover', objectPosition: 'center top' }}
              />
            ) : (
              <Box
                component="img"
                src={avatarSrc}
                alt={profile.name}
                sx={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center top',
                  display: 'block',
                }}
              />
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
