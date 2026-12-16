'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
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
  Divider,
  Tooltip,
  Popover,
  Badge,
  Chip,
} from '@mui/material';
import MenuOutlinedIcon from '@mui/icons-material/MenuOutlined';
import SpeedOutlinedIcon from '@mui/icons-material/SpeedOutlined';
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import AutoModeOutlinedIcon from '@mui/icons-material/AutoModeOutlined';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import CodeOutlinedIcon from '@mui/icons-material/CodeOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import MailOutlineOutlinedIcon from '@mui/icons-material/MailOutlineOutlined';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import EditNoteOutlinedIcon from '@mui/icons-material/EditNoteOutlined';
import ManageAccountsOutlinedIcon from '@mui/icons-material/ManageAccountsOutlined';
import BrandLogo from '@/components/BrandLogo';
import { ADMIN_TOKENS, LAYOUT } from '@/lib/constants';
import { logoutAdminAction } from '@/app/admin/actions';

const DRAWER_WIDTH = LAYOUT.ADMIN_DRAWER_WIDTH;

type AdminShellProps = {
  userEmail: string;
  unreadMessages?: number;
  children: React.ReactNode;
};

type NavItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
  active: boolean;
  external?: boolean;
  badge?: number;
};

function SidebarNav({
  unreadMessages = 0,
  onNavigate,
}: {
  unreadMessages?: number;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get('tab') ?? 'profile';
  const isCms = pathname.startsWith('/admin/cms');

  const groups: Array<{ title: string; items: NavItem[] }> = [
    {
      title: 'Dashboard',
      items: [
        {
          label: 'Overview',
          href: '/admin',
          icon: <SpeedOutlinedIcon sx={{ fontSize: 20 }} />,
          active: pathname === '/admin',
        },
        {
          label: 'Analytics',
          href: '/admin/analytics',
          icon: <InsightsOutlinedIcon sx={{ fontSize: 20 }} />,
          active: pathname.startsWith('/admin/analytics'),
        },
        {
          label: 'Messages',
          href: '/admin/messages',
          icon: <InboxOutlinedIcon sx={{ fontSize: 20 }} />,
          active: pathname.startsWith('/admin/messages'),
          badge: unreadMessages > 0 ? unreadMessages : undefined,
        },
        {
          label: 'Job Apply (AI)',
          href: '/admin/apply',
          icon: <AutoAwesomeOutlinedIcon sx={{ fontSize: 20 }} />,
          active: pathname.startsWith('/admin/apply'),
        },
      ],
    },
    {
      title: 'Portfolio CMS',
      items: [
        {
          label: 'Hero & Profile',
          href: '/admin/cms?tab=profile',
          icon: <PersonOutlineOutlinedIcon sx={{ fontSize: 20 }} />,
          active: isCms && currentTab === 'profile',
        },
        {
          label: 'Services',
          href: '/admin/cms?tab=services',
          icon: <AutoModeOutlinedIcon sx={{ fontSize: 20 }} />,
          active: isCms && currentTab === 'services',
        },
        {
          label: 'Work History',
          href: '/admin/cms?tab=experience',
          icon: <WorkOutlineOutlinedIcon sx={{ fontSize: 20 }} />,
          active: isCms && currentTab === 'experience',
        },
        {
          label: 'Skills & Stack',
          href: '/admin/cms?tab=skills',
          icon: <CodeOutlinedIcon sx={{ fontSize: 20 }} />,
          active: isCms && currentTab === 'skills',
        },
        {
          label: 'Education',
          href: '/admin/cms?tab=education',
          icon: <SchoolOutlinedIcon sx={{ fontSize: 20 }} />,
          active: isCms && currentTab === 'education',
        },
        {
          label: 'Contact CTA',
          href: '/admin/cms?tab=contact',
          icon: <MailOutlineOutlinedIcon sx={{ fontSize: 20 }} />,
          active: isCms && currentTab === 'contact',
        },
      ],
    },
    {
      title: 'Application',
      items: [
        {
          label: 'Account',
          href: '/admin/account',
          icon: <ManageAccountsOutlinedIcon sx={{ fontSize: 20 }} />,
          active: pathname.startsWith('/admin/account'),
        },
        {
          label: 'View Live Site',
          href: '/',
          icon: <OpenInNewOutlinedIcon sx={{ fontSize: 20 }} />,
          active: false,
          external: true,
        },
      ],
    },
  ];

  return (
    <Box sx={{ flex: 1, overflowY: 'auto', px: 2, pb: 2 }}>
      {groups.map((group, groupIndex) => (
        <Box key={group.title}>
          {groupIndex > 0 && <Divider sx={{ borderColor: '#EEF2F6', my: 1.5 }} />}
          <Typography
            sx={{
              fontSize: '0.8rem',
              fontWeight: 600,
              color: '#121926',
              px: 1.5,
              pt: 0.75,
              pb: 0.75,
              letterSpacing: '0.01em',
            }}
          >
            {group.title}
          </Typography>
          <List disablePadding sx={{ display: 'block' }}>
            {group.items.map((item) => {
              const linkProps = item.external
                ? {
                    component: 'a' as const,
                    href: item.href,
                    target: '_blank',
                    rel: 'noopener noreferrer',
                  }
                : {
                    component: Link,
                    href: item.href,
                    onClick: onNavigate,
                  };

              return (
                <ListItemButton
                  key={item.href}
                  {...linkProps}
                  sx={{
                    flexGrow: 0,
                    borderRadius: 2,
                    py: 1,
                    px: 1.5,
                    mb: 0.5,
                    minHeight: 42,
                    bgcolor: item.active ? '#EDE7F6' : 'transparent',
                    color: item.active ? '#5E35B1' : '#364152',
                    '&:hover': {
                      bgcolor: '#EDE7F6',
                      color: '#5E35B1',
                      '& .MuiListItemIcon-root': { color: '#5E35B1' },
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 34,
                      color: item.active ? '#5E35B1' : '#697586',
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    slotProps={{
                      primary: {
                        sx: {
                          fontSize: '0.875rem',
                          fontWeight: item.active ? 600 : 400,
                        },
                      },
                    }}
                  />
                  {item.badge !== undefined && (
                    <Chip
                      label={item.badge > 99 ? '99+' : item.badge}
                      size="small"
                      color="error"
                      sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }}
                    />
                  )}
                </ListItemButton>
              );
            })}
          </List>
        </Box>
      ))}

      <Box component="form" action={logoutAdminAction} sx={{ mt: 0.5 }}>
        <ListItemButton
          component="button"
          type="submit"
          sx={{
            width: '100%',
            flexGrow: 0,
            borderRadius: 2,
            py: 1,
            px: 1.5,
            minHeight: 42,
            color: '#364152',
            '&:hover': {
              bgcolor: 'rgba(255, 86, 48, 0.08)',
              color: '#B71D18',
              '& .MuiListItemIcon-root': { color: '#B71D18' },
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 34, color: '#697586' }}>
            <LogoutOutlinedIcon sx={{ fontSize: 20 }} />
          </ListItemIcon>
          <ListItemText
            primary="Sign out"
            slotProps={{
              primary: { sx: { fontSize: '0.875rem', fontWeight: 400 } },
            }}
          />
        </ListItemButton>
      </Box>
    </Box>
  );
}

export default function AdminShell({
  userEmail,
  unreadMessages = 0,
  children,
}: AdminShellProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [desktopOpen, setDesktopOpen] = React.useState(true);
  const [avatarAnchor, setAvatarAnchor] = React.useState<HTMLElement | null>(null);

  const initials = userEmail.slice(0, 2).toUpperCase();
  const avatarMenuOpen = Boolean(avatarAnchor);

  const sidebarContent = (isMobile: boolean) => (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#FFFFFF',
        borderRight: `1px solid ${ADMIN_TOKENS.border}`,
      }}
    >
      {/* Berry-style header row with logo + soft purple menu toggle */}
      <Box
        sx={{
          height: 68,
          px: 2.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0,
        }}
      >
        <Link href="/admin" style={{ textDecoration: 'none' }}>
          <BrandLogo size={32} tone="light" />
        </Link>
        <IconButton
          aria-label="Toggle sidebar"
          size="small"
          onClick={() => (isMobile ? setMobileOpen(false) : setDesktopOpen((prev) => !prev))}
          sx={{
            width: 34,
            height: 34,
            borderRadius: 2,
            bgcolor: '#EDE7F6',
            color: '#5E35B1',
            '&:hover': {
              bgcolor: '#5E35B1',
              color: '#FFFFFF',
            },
          }}
        >
          <MenuOutlinedIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Box>

      <React.Suspense fallback={null}>
        <SidebarNav
          unreadMessages={unreadMessages}
          onNavigate={isMobile ? () => setMobileOpen(false) : undefined}
        />
      </React.Suspense>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#EEF2F6' }}>
      {/* Desktop Sidebar */}
      {desktopOpen && (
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
            {sidebarContent(false)}
          </Box>
        </Box>
      )}

      {/* Mobile Drawer */}
      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, border: 'none' },
        }}
      >
        {sidebarContent(true)}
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
            px: { xs: 2, sm: 3.5 },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            bgcolor: '#FFFFFF',
            borderBottom: '1px solid #EEF2F6',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <IconButton
              aria-label="Open menu"
              size="small"
              onClick={() => setMobileOpen(true)}
              sx={{
                display: { xs: 'inline-flex', md: 'none' },
                width: 34,
                height: 34,
                borderRadius: 2,
                bgcolor: '#EDE7F6',
                color: '#5E35B1',
                '&:hover': { bgcolor: '#5E35B1', color: '#FFFFFF' },
              }}
            >
              <MenuOutlinedIcon sx={{ fontSize: 18 }} />
            </IconButton>
            {!desktopOpen && (
              <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1.5 }}>
                <IconButton
                  aria-label="Expand sidebar"
                  size="small"
                  onClick={() => setDesktopOpen(true)}
                  sx={{
                    width: 34,
                    height: 34,
                    borderRadius: 2,
                    bgcolor: '#EDE7F6',
                    color: '#5E35B1',
                    '&:hover': { bgcolor: '#5E35B1', color: '#FFFFFF' },
                  }}
                >
                  <MenuOutlinedIcon sx={{ fontSize: 18 }} />
                </IconButton>
                <Link href="/admin" style={{ textDecoration: 'none' }}>
                  <BrandLogo size={30} tone="light" />
                </Link>
              </Box>
            )}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Button
              component={Link}
              href="/admin/cms"
              variant="contained"
              size="small"
              startIcon={<EditNoteOutlinedIcon fontSize="small" />}
              sx={{
                bgcolor: '#5E35B1',
                '&:hover': { bgcolor: '#4527A0' },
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
                sx={{ color: '#697586' }}
              >
                <OpenInNewOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip
              title={
                unreadMessages > 0
                  ? `${unreadMessages} unread ${unreadMessages === 1 ? 'message' : 'messages'}`
                  : 'Messages'
              }
            >
              <IconButton
                component={Link}
                href="/admin/messages"
                size="small"
                aria-label="View messages"
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 2,
                  color: unreadMessages > 0 ? ADMIN_TOKENS.accent : '#697586',
                  bgcolor: unreadMessages > 0 ? ADMIN_TOKENS.accentSoft : 'transparent',
                  '&:hover': {
                    bgcolor: ADMIN_TOKENS.accentSoft,
                    color: ADMIN_TOKENS.accent,
                  },
                }}
              >
                <Badge badgeContent={unreadMessages} color="error" max={99}>
                  <NotificationsNoneOutlinedIcon fontSize="small" />
                </Badge>
              </IconButton>
            </Tooltip>
            <Tooltip title="Account menu">
              <IconButton
                onClick={(e) => setAvatarAnchor(e.currentTarget)}
                size="small"
                aria-label="Open account menu"
                aria-controls={avatarMenuOpen ? 'admin-account-popover' : undefined}
                aria-haspopup="true"
                aria-expanded={avatarMenuOpen ? 'true' : undefined}
                sx={{
                  p: 0.35,
                  border: '2px solid',
                  borderColor: avatarMenuOpen ? '#5E35B1' : 'transparent',
                  transition: 'border-color 0.15s ease',
                  '&:hover': { borderColor: '#EDE7F6' },
                }}
              >
                <Avatar
                  src="/profile.jpg"
                  alt="Admin avatar"
                  sx={{
                    width: 34,
                    height: 34,
                    bgcolor: '#5E35B1',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                  }}
                >
                  {initials}
                </Avatar>
              </IconButton>
            </Tooltip>

            <Popover
              id="admin-account-popover"
              open={avatarMenuOpen}
              anchorEl={avatarAnchor}
              onClose={() => setAvatarAnchor(null)}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              slotProps={{
                paper: {
                  sx: {
                    mt: 1,
                    width: 240,
                    borderRadius: 3,
                    border: '1px solid #EEF2F6',
                    boxShadow:
                      '0 0 2px 0 rgba(145, 158, 171, 0.24), 0 16px 32px -4px rgba(145, 158, 171, 0.2)',
                    overflow: 'hidden',
                  },
                },
              }}
            >
              <Box sx={{ px: 2, py: 1.75, display: 'flex', alignItems: 'center', gap: 1.25 }}>
                <Avatar
                  src="/profile.jpg"
                  alt="Admin avatar"
                  sx={{ width: 38, height: 38, bgcolor: '#5E35B1', fontSize: '0.82rem' }}
                >
                  {initials}
                </Avatar>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="subtitle2" noWrap sx={{ fontWeight: 700, color: '#121926' }}>
                    Portfolio Admin
                  </Typography>
                  <Typography variant="caption" noWrap sx={{ display: 'block', color: '#697586' }}>
                    {userEmail}
                  </Typography>
                </Box>
              </Box>

              <Divider sx={{ borderColor: '#EEF2F6' }} />

              <List sx={{ p: 1 }}>
                <ListItemButton
                  component={Link}
                  href="/admin/account"
                  onClick={() => setAvatarAnchor(null)}
                  sx={{
                    flexGrow: 0,
                    borderRadius: 2,
                    py: 1,
                    px: 1.5,
                    color: '#364152',
                    '&:hover': {
                      bgcolor: '#EDE7F6',
                      color: '#5E35B1',
                      '& .MuiListItemIcon-root': { color: '#5E35B1' },
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 34, color: '#697586' }}>
                    <ManageAccountsOutlinedIcon sx={{ fontSize: 20 }} />
                  </ListItemIcon>
                  <ListItemText
                    primary="Account"
                    slotProps={{ primary: { sx: { fontSize: '0.875rem', fontWeight: 500 } } }}
                  />
                </ListItemButton>

                <Box component="form" action={logoutAdminAction}>
                  <ListItemButton
                    component="button"
                    type="submit"
                    sx={{
                      width: '100%',
                      flexGrow: 0,
                      borderRadius: 2,
                      py: 1,
                      px: 1.5,
                      color: '#364152',
                      '&:hover': {
                        bgcolor: 'rgba(255, 86, 48, 0.08)',
                        color: '#B71D18',
                        '& .MuiListItemIcon-root': { color: '#B71D18' },
                      },
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 34, color: '#697586' }}>
                      <LogoutOutlinedIcon sx={{ fontSize: 20 }} />
                    </ListItemIcon>
                    <ListItemText
                      primary="Sign out"
                      slotProps={{ primary: { sx: { fontSize: '0.875rem', fontWeight: 500 } } }}
                    />
                  </ListItemButton>
                </Box>
              </List>
            </Popover>
          </Box>
        </Box>

        {/* Page Container */}
        <Box
          component="main"
          sx={{
            flex: 1,
            p: { xs: 2, sm: 3.5 },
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
