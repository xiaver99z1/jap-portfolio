import { requireAdminOrSetup } from '@/lib/auth';
import { listContactMessages } from '@/lib/messages';
import DbSetupNotice from '@/components/admin/DbSetupNotice';
import AdminShell from '@/components/admin/AdminShell';
import MessagesView from '@/components/admin/MessagesView';

export const dynamic = 'force-dynamic';

export default async function AdminMessagesPage() {
  const auth = await requireAdminOrSetup();
  if (auth.status === 'no_db') {
    return <DbSetupNotice />;
  }

  const messages = await listContactMessages();
  const unreadMessages = messages.filter((m) => m.status === 'unread').length;

  return (
    <AdminShell userEmail={auth.user.email} unreadMessages={unreadMessages}>
      <MessagesView initialMessages={messages} />
    </AdminShell>
  );
}
