'use client';

import * as React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Stack,
  Chip,
  Button,
  IconButton,
  Tooltip,
  Divider,
} from '@mui/material';
import ReplyOutlinedIcon from '@mui/icons-material/ReplyOutlined';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import MarkEmailUnreadOutlinedIcon from '@mui/icons-material/MarkEmailUnreadOutlined';
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import { ADMIN_TOKENS, type MessageStatus } from '@/lib/constants';
import type { ContactMessageRecord } from '@/lib/messages';
import { deleteMessageAction, updateMessageStatusAction } from '@/app/admin/actions';

type FilterStatus = 'all' | MessageStatus;

export default function MessagesView({
  initialMessages,
}: {
  initialMessages: ContactMessageRecord[];
}) {
  const [messages, setMessages] = React.useState(initialMessages);
  const [filter, setFilter] = React.useState<FilterStatus>('all');
  const [busyId, setBusyId] = React.useState<number | null>(null);

  const counts = React.useMemo(() => {
    const result = { all: messages.length, unread: 0, read: 0, archived: 0 };
    for (const msg of messages) {
      if (msg.status === 'unread') result.unread += 1;
      else if (msg.status === 'read') result.read += 1;
      else if (msg.status === 'archived') result.archived += 1;
    }
    return result;
  }, [messages]);

  const filtered = React.useMemo(
    () => (filter === 'all' ? messages : messages.filter((m) => m.status === filter)),
    [messages, filter]
  );

  const handleStatusChange = async (id: number, status: MessageStatus) => {
    setBusyId(id);
    try {
      const res = await updateMessageStatusAction(id, status);
      if (res.ok) {
        setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Permanently delete this inquiry message?')) return;
    setBusyId(id);
    try {
      const res = await deleteMessageAction(id);
      if (res.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== id));
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontSize: { xs: '1.5rem', sm: '1.75rem' }, mb: 0.5 }}>
            Employer Inquiries
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Messages submitted through the &ldquo;Get in Touch&rdquo; form on your portfolio
          </Typography>
        </Box>

        <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: 'wrap' }}>
          {(['all', 'unread', 'read', 'archived'] as const).map((key) => {
            const active = filter === key;
            return (
              <Chip
                key={key}
                label={`${key} (${counts[key]})`}
                size="small"
                clickable
                onClick={() => setFilter(key)}
                sx={{
                  textTransform: 'capitalize',
                  fontWeight: active ? 700 : 500,
                  bgcolor: active ? ADMIN_TOKENS.accentSoft : '#FFFFFF',
                  color: active ? ADMIN_TOKENS.accent : '#637381',
                  border: `1px solid ${active ? ADMIN_TOKENS.accent : ADMIN_TOKENS.border}`,
                }}
              />
            );
          })}
        </Stack>
      </Box>

      {filtered.length === 0 ? (
        <Card>
          <CardContent sx={{ py: 7, textAlign: 'center' }}>
            <InboxOutlinedIcon sx={{ fontSize: 44, color: '#919EAB', mb: 1.5 }} />
            <Typography variant="h6" sx={{ mb: 0.5 }}>
              No messages here yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {filter === 'all'
                ? 'When employers or clients contact you through your portfolio, their inquiries will appear here and in your email inbox.'
                : `No ${filter} messages found.`}
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={2.5}>
          {filtered.map((msg) => {
            const isUnread = msg.status === 'unread';
            const isBusy = busyId === msg.id;
            const replySubject = encodeURIComponent(`Re: ${msg.inquiryType} — JAP.dev`);

            return (
              <Card
                key={msg.id}
                sx={{
                  borderLeft: isUnread ? `4px solid ${ADMIN_TOKENS.accent}` : '4px solid transparent',
                }}
              >
                <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
                  <Box
                    sx={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: 1.5,
                      mb: 1.5,
                    }}
                  >
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <Typography variant="h6" sx={{ fontSize: '1.05rem' }}>
                          {msg.name}
                        </Typography>
                        {isUnread && (
                          <Chip
                            label="New"
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              bgcolor: ADMIN_TOKENS.accentSoft,
                              color: ADMIN_TOKENS.accent,
                            }}
                          />
                        )}
                        <Chip
                          label={msg.inquiryType}
                          size="small"
                          variant="outlined"
                          sx={{ height: 22, fontSize: '0.74rem' }}
                        />
                        {msg.budget && (
                          <Chip
                            label={msg.budget}
                            size="small"
                            sx={{
                              height: 22,
                              fontSize: '0.74rem',
                              bgcolor: 'rgba(0, 167, 111, 0.12)',
                              color: '#007867',
                            }}
                          />
                        )}
                      </Box>

                      <Stack
                        direction="row"
                        spacing={2}
                        useFlexGap
                        sx={{ flexWrap: 'wrap', mt: 0.5, color: '#637381', fontSize: '0.82rem' }}
                      >
                        <Typography variant="caption" color="text.secondary">
                          {msg.email}
                        </Typography>
                        {msg.company && (
                          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4 }}>
                            <BusinessOutlinedIcon sx={{ fontSize: 14 }} />
                            <Typography variant="caption" color="text.secondary">
                              {msg.company}
                            </Typography>
                          </Box>
                        )}
                        <Typography
                          variant="caption"
                          sx={{ fontFamily: 'var(--font-mono)', color: '#919EAB' }}
                        >
                          {new Date(msg.createdAt).toLocaleString()}
                        </Typography>
                      </Stack>
                    </Box>

                    <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                      <Button
                        size="small"
                        variant="contained"
                        startIcon={<ReplyOutlinedIcon fontSize="small" />}
                        href={`mailto:${msg.email}?subject=${replySubject}`}
                        onClick={() => {
                          if (isUnread) void handleStatusChange(msg.id, 'read');
                        }}
                        sx={{
                          bgcolor: ADMIN_TOKENS.accent,
                          '&:hover': { bgcolor: ADMIN_TOKENS.accentDark },
                        }}
                      >
                        Reply
                      </Button>

                      <Tooltip title={isUnread ? 'Mark as read' : 'Mark as unread'}>
                        <span>
                          <IconButton
                            size="small"
                            disabled={isBusy}
                            onClick={() =>
                              void handleStatusChange(msg.id, isUnread ? 'read' : 'unread')
                            }
                          >
                            {isUnread ? (
                              <MarkEmailReadOutlinedIcon fontSize="small" />
                            ) : (
                              <MarkEmailUnreadOutlinedIcon fontSize="small" />
                            )}
                          </IconButton>
                        </span>
                      </Tooltip>

                      {msg.status !== 'archived' && (
                        <Tooltip title="Archive">
                          <span>
                            <IconButton
                              size="small"
                              disabled={isBusy}
                              onClick={() => void handleStatusChange(msg.id, 'archived')}
                            >
                              <ArchiveOutlinedIcon fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                      )}

                      <Tooltip title="Delete">
                        <span>
                          <IconButton
                            size="small"
                            color="error"
                            disabled={isBusy}
                            onClick={() => void handleDelete(msg.id)}
                          >
                            <DeleteOutlineOutlinedIcon fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </Stack>
                  </Box>

                  <Divider sx={{ my: 1.5, borderColor: ADMIN_TOKENS.border }} />

                  <Typography
                    variant="body2"
                    sx={{
                      whiteSpace: 'pre-wrap',
                      lineHeight: 1.7,
                      color: '#1C252E',
                    }}
                  >
                    {msg.message}
                  </Typography>
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}
