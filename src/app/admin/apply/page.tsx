import { headers } from 'next/headers';
import { requireAdminOrSetup } from '@/lib/auth';
import { fetchPortfolioRecordUncached } from '@/lib/portfolio';
import { getUnreadMessageCount } from '@/lib/messages';
import { isEmailProviderConfigured } from '@/lib/mailer';
import {
  buildGeneralApplicationEmail,
  getConfiguredAiProvider,
  listSentApplications,
} from '@/lib/applications';
import DbSetupNotice from '@/components/admin/DbSetupNotice';
import AdminShell from '@/components/admin/AdminShell';
import ApplyComposerView from '@/components/admin/ApplyComposerView';

export const dynamic = 'force-dynamic';

async function resolveDefaultPortfolioUrl(): Promise<string> {
  if (process.env.APP_URL?.trim()) {
    return process.env.APP_URL.trim().replace(/\/+$/, '');
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`;
  }
  const h = await headers();
  const host = h.get('x-forwarded-host') || h.get('host');
  if (host && !host.startsWith('localhost') && !host.startsWith('127.0.0.1')) {
    const proto = h.get('x-forwarded-proto') || 'https';
    return `${proto}://${host}`;
  }
  return 'https://jap-portfolio-gamma.vercel.app';
}

export default async function AdminApplyPage() {
  const auth = await requireAdminOrSetup();
  if (auth.status === 'no_db') {
    return <DbSetupNotice />;
  }

  const [record, unreadMessages, history, defaultPortfolioUrl] = await Promise.all([
    fetchPortfolioRecordUncached(),
    getUnreadMessageCount(),
    listSentApplications(),
    resolveDefaultPortfolioUrl(),
  ]);

  const initialGeneralDraft = buildGeneralApplicationEmail(
    record.data,
    defaultPortfolioUrl,
    'fullstack'
  );

  return (
    <AdminShell userEmail={auth.user.email} unreadMessages={unreadMessages}>
      <ApplyComposerView
        defaultPortfolioUrl={defaultPortfolioUrl}
        initialGeneralDraft={initialGeneralDraft}
        configuredAiProvider={getConfiguredAiProvider()}
        emailConfigured={isEmailProviderConfigured()}
        initialHistory={history}
      />
    </AdminShell>
  );
}
