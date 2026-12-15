export const CACHE_TAGS = {
  PORTFOLIO: 'portfolio-content',
} as const;

export const LAYOUT = {
  STICKY_SCROLL_MARGIN: '76px',
  ADMIN_DRAWER_WIDTH: 260,
} as const;

export const NAV_LINKS = [
  { label: 'Services', href: '#services' },
  { label: 'Experience', href: '#experience' },
  { label: 'Skills', href: '#skills' },
  { label: 'Education', href: '#education' },
  { label: 'Contact', href: '#contact' },
] as const;

export const SKILL_CATEGORIES = [
  'frontend',
  'backend',
  'database',
  'cloud & devops',
  'integrations',
  'tooling',
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

export const SKILL_CATEGORY_COLORS: Record<string, string> = {
  frontend: '#1877F2',
  backend: '#FFAB00',
  database: '#8E33FF',
  'cloud & devops': '#00B8D9',
  integrations: '#FF5630',
  tooling: '#00A76F',
};

export const CHART_PALETTE = [
  '#1877F2',
  '#FFAB00',
  '#5E35B1',
  '#FF5630',
  '#00A76F',
  '#00B8D9',
  '#637381',
] as const;

export const CMS_TAB_KEYS = [
  'profile',
  'services',
  'experience',
  'skills',
  'education',
  'contact',
] as const;

export type CmsTabKey = (typeof CMS_TAB_KEYS)[number];

export const ADMIN_TOKENS = {
  accent: '#5E35B1',
  accentDark: '#4527A0',
  accentSoft: '#EDE7F6',
  canvas: '#EEF2F6',
  border: '#EEF2F6',
  ink: '#121926',
  text: '#364152',
  muted: '#697586',
  authBackdrop:
    'radial-gradient(circle at 10% 10%, rgba(24, 119, 242, 0.08), transparent 40%), radial-gradient(circle at 90% 90%, rgba(142, 51, 255, 0.08), transparent 40%), #F9FAFB',
} as const;

export type KpiCardVariant = 'sky' | 'lavender' | 'amber' | 'coral';

export const KPI_CARD_VARIANTS: Record<
  KpiCardVariant,
  {
    bg: string;
    textColor: string;
    iconColor: string;
    sparkColor: string;
    sparkPoints: string;
  }
> = {
  sky: {
    bg: 'linear-gradient(135deg, rgba(208, 242, 255, 0.95) 0%, rgba(232, 246, 255, 0.75) 100%)',
    textColor: '#04297A',
    iconColor: '#0C53B7',
    sparkColor: '#1877F2',
    sparkPoints: '2,26 16,20 30,22 44,12 58,15 76,6',
  },
  lavender: {
    bg: 'linear-gradient(135deg, rgba(239, 214, 255, 0.95) 0%, rgba(247, 236, 255, 0.75) 100%)',
    textColor: '#27097A',
    iconColor: '#5119B7',
    sparkColor: '#8E33FF',
    sparkPoints: '2,24 18,16 32,20 48,10 62,14 76,4',
  },
  amber: {
    bg: 'linear-gradient(135deg, rgba(255, 245, 204, 0.95) 0%, rgba(255, 251, 235, 0.75) 100%)',
    textColor: '#7A4100',
    iconColor: '#B76E00',
    sparkColor: '#FFAB00',
    sparkPoints: '2,22 18,24 32,16 48,18 62,10 76,12',
  },
  coral: {
    bg: 'linear-gradient(135deg, rgba(255, 233, 213, 0.95) 0%, rgba(255, 245, 236, 0.75) 100%)',
    textColor: '#7A0916',
    iconColor: '#B71D18',
    sparkColor: '#FF5630',
    sparkPoints: '2,26 16,22 30,18 46,20 60,10 76,8',
  },
};

export const PASSWORD_CONSTRAINTS = {
  minLength: 8,
  letterRegex: /[A-Za-z]/,
  numberRegex: /[0-9]/,
} as const;

export const INQUIRY_TYPES = [
  'Full-time Role',
  'Contract / Freelance',
  'Business / Payroll Automation',
  'Booking / E-Commerce Project',
  'General Inquiry',
] as const;

export type InquiryType = (typeof INQUIRY_TYPES)[number];

export const BUDGET_RANGES = [
  'Not sure yet',
  'Salaried / Full-time',
  'Under $1,000',
  '$1,000 – $3,000',
  '$3,000 – $10,000',
  '$10,000+',
] as const;

export type MessageStatus = 'unread' | 'read' | 'archived';

export const CONTACT_LIMITS = {
  nameMin: 2,
  nameMax: 100,
  companyMax: 100,
  messageMin: 10,
  messageMax: 3000,
  rateLimit15m: 3,
  rateLimit24h: 10,
  minSubmitDelayMs: 2500,
  captchaTtlMs: 15 * 60 * 1000,
} as const;
