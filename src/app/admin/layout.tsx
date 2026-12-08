import type { Metadata } from 'next';
import AdminThemeProvider from './AdminThemeProvider';

export const metadata: Metadata = {
  title: 'Admin — JAP.dev Portfolio',
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <AdminThemeProvider>{children}</AdminThemeProvider>;
}
