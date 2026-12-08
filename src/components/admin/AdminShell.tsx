'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Avatar,
  IconButton,
  Button,
  Chip,
  Divider,
  Tooltip,
} from '@mui/material';
import MenuOutlinedIcon from '@mui/icons-material/MenuOutlined';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import EditNoteOutlinedIcon from '@mui/icons-material/EditNoteOutlined';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import StorageOutlinedIcon from '@mui/icons-material/StorageOutlined';
import BrandLogo from '@/components/BrandLogo';
import { logoutAdminAction } from '@/app/admin/actions';

const DRAWER_WIDTH = 264;

type AdminShellProps = {
  userEmail: string;
  children: React.ReactNode;
};

export default function AdminShell({ userEmail, children }: AdminShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const initials = userEmail.slice(0, 2).toUpperCase();

  const navItems = [
    {
      label: 'Dashboard',
      href: '/admin',
      icon: <DashboardOutlinedIcon fontSize="small" />,
      active: pathname === '/admin',
    },
    {
      label: 'CMS Editor',
      href: '/admin/cms',
      icon: <EditNoteOutlinedIcon fontSize="small" />,
      active: pathname.startsWith('/admin/cms'),
      badge: '6',
    },
  ];

  const sidebarContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#FFFFFF',
        borderRight: '1px solid rgba(145, 158, 171, 0.16)',
        px: 2,
        py: 2.5,
      }}
    >
      <Box sx={{ px: 1, mb: 3 }}>
        <Link href="/admin" style={{ textDecoration: 'none' }}>
          <BrandLogo size={34} subtitle="admin console" tone="light" />
        </Link>
      </Box>

      {/* Account pill matching reference workspace switcher */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          p: 1.5,
          mb: 3,
          borderRadius: 2.5,
          bgcolor: '#F4F6F8',
        }}
      >
        <Avatar
          sx={{
            width: 36,
            height: 36,
            bgcolor: '#1877F2',
            fontSize: '0.82rem',
            fontWeight: 700,
          }}
        >
          {initials}
        </Avatar>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            variant="subtitle2"
            noWrap
            sx={{ fontWeight: 600, color: '#1C252E', lineHeight: 1.25 }}
          >
            Portfolio Admin
          </Typography>
          <Typography variant="caption" noWrap sx={{ display: 'block', color: '#637381' }}>
            {userEmail}
          </Typography>
        </Box>
      </Box>

      {/* Navigation */}
      <List sx={{ p: 0, flex: 1, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        {navItems.map((item) => (
          <ListItemButton
            key={item.href}
            component={Link}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            sx={{
              borderRadius: 2,
              py: 1.1,
              px: 1.5,
              bgcolor: item.active ? 'rgba(24, 119, 242, 0.08)' : 'transparent',
              color: item.active ? '#1877F2' : '#637381',
              '&:hover': {
                bgcolor: item.active
                  ? 'rgba(24, 119, 242, 0.12)'
                  : 'rgba(145, 158, 171, 0.08)',
              },
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: 36,
                color: item.active ? '#1877F2' : '#637381',
              }}
            >
              {item.icon}
            </ListItemIcon>
            <ListItemText
              primary={item.label}
              slotProps={{
                primary: {
                  sx: {
                    fontSize: '0.88rem',
                    fontWeight: item.active ? 600 : 500,
                  },
                },
              }}
            />
            {item.badge && (
              <Chip
                label={item.badge}
                size="small"
                sx={{
                  height: 20,
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  bgcolor: 'rgba(255, 171, 0, 0.16)',
                  color: '#B76E00',
                }}
              />
            )}
          </ListItemButton>
        ))}

        <ListItemButton
          component="a"
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          sx={{
            borderRadius: 2,
            py: 1.1,
            px: 1.5,
            color: '#637381',
            '&:hover': { bgcolor: 'rgba(145, 158, 171, 0.08)' },
          }}
        >
          <ListItemIcon sx={{ minWidth: 36, color: '#637381' }}>
            <OpenInNewOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText
            primary="View Live Site"
            slotProps={{ primary: { sx: { fontSize: '0.88rem', fontWeight: 500 } } }}
          />
        </ListItemButton>
      </List>

      {/* Bottom Neon DB status + Sign out */}
      <Box
        sx={{
          p: 2,
          borderRadius: 2.5,
          bgcolor: '#F4F6F8',
          mb: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
          <StorageOutlinedIcon sx={{ fontSize: 16, color: '#00A76F' }} />
          <Typography variant="caption" sx={{ fontWeight: 700, color: '#1C252E' }}>
            Neon PostgreSQL
          </Typography>
        </Box>
        <Typography variant="caption" sx={{ color: '#637381', display: 'block', lineHeight: 1.4 }}>
          Changes saved in CMS publish immediately to your portfolio.
        </Typography>
      </Box>

      <Divider sx={{ mb: 1.5 }} />

      <Box component="form" action={logoutAdminAction}>
        <Button
          type="submit"
          fullWidth
          startIcon={<LogoutOutlinedIcon fontSize="small" />}
          sx={{
            justifyContent: 'flex-start',
            px: 1.5,
            py: 1,
            color: '#637381',
            '&:hover': { bgcolor: 'rgba(255, 86, 48, 0.08)', color: '#B71D18' },
          }}
        >
          Sign out
        </Button>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Desktop Sidebar */}
      <Box
        component="nav"
        sx={{
          width: { md: DRAWER_WIDTH },
          flexShrink: { md: 0 },
          display: { xs: 'none', md: 'block' },
        }}
      >
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: DRAWER_WIDTH,
            height: '100vh',
          }}
        >
          {sidebarContent}
        </Box>
      </Box>

      {/* Mobile Drawer */}
      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, border: 'none' },
        }}
      >
        {sidebarContent}
      </Drawer>

      {/* Main Content Area */}
      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        {/* Top Bar */}
        <Box
          component="header"
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 10,
            height: 68,
            px: { xs: 2, sm: 4 },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            bgcolor: 'rgba(249, 250, 251, 0.85)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
              sx={{ display: { md: 'none' }, color: '#1C252E' }}
            >
              <MenuOutlinedIcon />
            </IconButton>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Button
              component={Link}
              href="/admin/cms"
              variant="contained"
              size="small"
              startIcon={<EditNoteOutlinedIcon fontSize="small" />}
              sx={{
                bgcolor: '#1C252E',
                '&:hover': { bgcolor: '#2D3A46' },
                px: 2,
              }}
            >
              Edit Portfolio
            </Button>
            <Tooltip title="Open live site">
              <IconButton
                component="a"
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                size="small"
                sx={{ color: '#637381' }}
              >
                <OpenInNewOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title={userEmail}>
              <Avatar
                sx={{
                  width: 34,
                  height: 34,
                  bgcolor: '#1877F2',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                }}
              >
                {initials}
              </Avatar>
            </Tooltip>
          </Box>
        </Box>

        {/* Page Container */}
        <Box
          component="main"
          sx={{
            flex: 1,
            px: { xs: 2, sm: 4 },
            pb: 6,
            pt: 1,
            maxWidth: 1280,
            width: '100%',
            mx: 'auto',
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}
