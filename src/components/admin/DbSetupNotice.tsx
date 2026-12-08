'use client';

import { Box, Card, CardContent, Typography, Alert, Button } from '@mui/material';
import StorageOutlinedIcon from '@mui/icons-material/StorageOutlined';
import BrandLogo from '@/components/BrandLogo';

export default function DbSetupNotice() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3,
      }}
    >
      <Card sx={{ maxWidth: 540, width: '100%' }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ mb: 3 }}>
            <BrandLogo size={40} subtitle="admin console" tone="light" />
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
            <StorageOutlinedIcon color="primary" />
            <Typography variant="h5">Connect Neon PostgreSQL</Typography>
          </Box>

          <Alert severity="warning" sx={{ mb: 2.5, borderRadius: 2 }}>
            <code>DATABASE_URL</code> is not set yet. Add your Neon PostgreSQL connection string to
            enable admin authentication and the live CMS.
          </Alert>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.7 }}>
            1. Copy <code>.env.example</code> to <code>.env.local</code> in your project root.
            <br />
            2. Paste your Neon connection string as <code>DATABASE_URL</code>.
            <br />
            3. Restart the dev server and visit <code>/admin/setup</code> to create your admin
            account.
          </Typography>

          <Box
            component="pre"
            sx={{
              p: 2,
              borderRadius: 2,
              bgcolor: '#F4F6F8',
              color: '#1C252E',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.78rem',
              overflowX: 'auto',
              mb: 3,
            }}
          >
            {`DATABASE_URL="postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require"`}
          </Box>

          <Button variant="outlined" href="/">
            Back to Portfolio
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
}
