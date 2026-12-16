'use client';

import * as React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Stack,
  Chip,
  Alert,
  Snackbar,
  Divider,
  IconButton,
  Tooltip,
  ToggleButton,
  ToggleButtonGroup,
  CircularProgress,
  MenuItem,
} from '@mui/material';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import { ADMIN_TOKENS } from '@/lib/constants';
import type {
  GeneratedApplicationEmail,
  GeneralTemplateKey,
  GeneratorProvider,
  SentApplicationRecord,
} from '@/lib/applications';
import {
  deleteSentApplicationAction,
  generateApplicationEmailAction,
  sendApplicationEmailAction,
} from '@/app/admin/actions';

type ApplyComposerViewProps = {
  defaultPortfolioUrl: string;
  initialGeneralDraft: GeneratedApplicationEmail;
  configuredAiProvider: 'gemini' | 'openai' | null;
  emailConfigured: boolean;
  initialHistory: SentApplicationRecord[];
};

const GENERAL_TEMPLATES: Array<{ value: GeneralTemplateKey; label: string }> = [
  { value: 'fullstack', label: 'General Full-Stack Developer' },
  { value: 'freelance', label: 'Freelance / Contract Developer' },
  { value: 'automation', label: 'Business & Payroll Automation Pitch' },
];

const PROVIDER_LABELS: Record<GeneratorProvider, string> = {
  gemini: 'Google Gemini AI',
  openai: 'OpenAI',
  'smart-matcher': 'Smart Resume Matcher',
  'default-template': 'General Default Template',
};

export default function ApplyComposerView({
  defaultPortfolioUrl,
  initialGeneralDraft,
  configuredAiProvider,
  emailConfigured,
  initialHistory,
}: ApplyComposerViewProps) {
  const [mode, setMode] = React.useState<'ai' | 'general'>('ai');
  const [template, setTemplate] = React.useState<GeneralTemplateKey>('fullstack');
  const [employerEmail, setEmployerEmail] = React.useState('');
  const [portfolioUrl, setPortfolioUrl] = React.useState(defaultPortfolioUrl);
  const [jobDescription, setJobDescription] = React.useState('');

  const [subject, setSubject] = React.useState(initialGeneralDraft.subject);
  const [body, setBody] = React.useState(initialGeneralDraft.body);
  const [matchedSkills, setMatchedSkills] = React.useState<string[]>(
    initialGeneralDraft.matchedSkills
  );
  const [lastProvider, setLastProvider] = React.useState<GeneratorProvider>(
    initialGeneralDraft.provider
  );

  const [history, setHistory] = React.useState<SentApplicationRecord[]>(initialHistory);
  const [generating, setGenerating] = React.useState(false);
  const [sending, setSending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [toast, setToast] = React.useState<{
    open: boolean;
    severity: 'success' | 'info' | 'error';
    message: string;
  }>({ open: false, severity: 'success', message: '' });

  const normalizedEmail = employerEmail.trim().toLowerCase();
  const previousToSameEmployer = React.useMemo(
    () =>
      normalizedEmail
        ? history.find((item) => item.employerEmail.toLowerCase() === normalizedEmail)
        : undefined,
    [history, normalizedEmail]
  );

  const runGenerate = async (
    nextMode: 'ai' | 'general' = mode,
    nextTemplate: GeneralTemplateKey = template
  ) => {
    setError(null);
    setGenerating(true);
    try {
      const res = await generateApplicationEmailAction({
        mode: nextMode,
        template: nextTemplate,
        portfolioUrl,
        jobDescription,
      });

      if (!res.ok) {
        setError(res.error);
        return;
      }

      setSubject(res.data.subject);
      setBody(res.data.body);
      setMatchedSkills(res.data.matchedSkills);
      setLastProvider(res.data.provider);
      setToast({
        open: true,
        severity: 'success',
        message:
          nextMode === 'ai'
            ? `Generated tailored email using ${PROVIDER_LABELS[res.data.provider]}.`
            : 'Loaded general default subject and body.',
      });
    } finally {
      setGenerating(false);
    }
  };

  const handleModeChange = (_e: React.MouseEvent<HTMLElement>, next: 'ai' | 'general' | null) => {
    if (!next) return;
    setMode(next);
    setError(null);
    if (next === 'general') {
      void runGenerate('general', template);
    }
  };

  const handleTemplateChange = (nextTemplate: GeneralTemplateKey) => {
    setTemplate(nextTemplate);
    void runGenerate('general', nextTemplate);
  };

  const handleSend = async () => {
    setError(null);
    if (!employerEmail.trim()) {
      setError('Please enter the employer email address first.');
      return;
    }
    if (!subject.trim() || !body.trim()) {
      setError('Email subject and body cannot be empty.');
      return;
    }

    setSending(true);
    try {
      const res = await sendApplicationEmailAction({
        employerEmail: employerEmail.trim(),
        subject: subject.trim(),
        body: body.trim(),
        portfolioUrl: portfolioUrl.trim(),
        mode,
        jobDescription: mode === 'ai' ? jobDescription : '',
      });

      if (!res.ok) {
        setError(res.error);
        return;
      }

      if (res.record) {
        setHistory((prev) => [res.record!, ...prev]);
      }

      setToast({
        open: true,
        severity: 'success',
        message: `Application sent to ${employerEmail.trim()}!`,
      });
      setEmployerEmail('');
      setJobDescription('');
    } finally {
      setSending(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
      setToast({
        open: true,
        severity: 'info',
        message: 'Copied subject and email body to clipboard.',
      });
    } catch {
      setToast({
        open: true,
        severity: 'error',
        message: 'Could not copy to clipboard.',
      });
    }
  };

  const handleDeleteHistory = async (id: number) => {
    if (!window.confirm('Remove this sent application from history?')) return;
    const res = await deleteSentApplicationAction(id);
    if (res.ok) {
      setHistory((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const mailtoHref = `mailto:${encodeURIComponent(employerEmail.trim())}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;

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
            Job Application Composer
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Generate a tailored application email from a job description or use a general default,
            then send directly to the employer with your portfolio link.
          </Typography>
        </Box>

        <Chip
          size="small"
          icon={<AutoAwesomeOutlinedIcon sx={{ fontSize: 16 }} />}
          label={
            configuredAiProvider === 'gemini'
              ? 'AI: Google Gemini Ready'
              : configuredAiProvider === 'openai'
                ? 'AI: OpenAI Ready'
                : 'AI: Smart Matcher (add GEMINI_API_KEY for LLM)'
          }
          sx={{
            bgcolor: ADMIN_TOKENS.accentSoft,
            color: ADMIN_TOKENS.accent,
            fontWeight: 600,
          }}
        />
      </Box>

      {!emailConfigured && (
        <Alert severity="warning" sx={{ mb: 3, borderRadius: 2.5 }}>
          Email sending is not configured yet. Add <code>SMTP_USER</code> &amp;{' '}
          <code>SMTP_PASS</code> (Google App Password) in your environment to send directly, or use{' '}
          <strong>Copy</strong> / <strong>Open Mail App</strong> below.
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2.5 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Main 2-column Composer */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '5fr 7fr' },
          gap: 3,
          mb: 3.5,
          alignItems: 'start',
        }}
      >
        {/* Left: Employer Email, Mode, Job Description */}
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              1. Employer &amp; Generator Mode
            </Typography>

            <Stack spacing={2.25}>
              <TextField
                label="Employer Email"
                type="email"
                required
                fullWidth
                size="small"
                value={employerEmail}
                onChange={(e) => setEmployerEmail(e.target.value)}
                placeholder="hr@company.com"
              />

              {previousToSameEmployer && (
                <Alert
                  severity="warning"
                  icon={<WarningAmberOutlinedIcon fontSize="small" />}
                  sx={{ py: 0.5, borderRadius: 2 }}
                >
                  You already applied to <strong>{previousToSameEmployer.employerEmail}</strong> on{' '}
                  {new Date(previousToSameEmployer.createdAt).toLocaleDateString()}.
                </Alert>
              )}

              <TextField
                label="Portfolio Link Included in Email"
                fullWidth
                size="small"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://jap-portfolio-gamma.vercel.app"
              />

              <Box>
                <Typography
                  variant="caption"
                  sx={{ fontWeight: 700, color: ADMIN_TOKENS.text, display: 'block', mb: 1 }}
                >
                  Choose Email Mode
                </Typography>
                <ToggleButtonGroup
                  value={mode}
                  exclusive
                  onChange={handleModeChange}
                  fullWidth
                  size="small"
                  sx={{
                    '& .MuiToggleButton-root': {
                      textTransform: 'none',
                      fontWeight: 600,
                      py: 1,
                      gap: 0.75,
                      borderColor: ADMIN_TOKENS.border,
                      '&.Mui-selected': {
                        bgcolor: ADMIN_TOKENS.accentSoft,
                        color: ADMIN_TOKENS.accent,
                        borderColor: ADMIN_TOKENS.accent,
                        '&:hover': { bgcolor: ADMIN_TOKENS.accentSoft },
                      },
                    },
                  }}
                >
                  <ToggleButton value="ai">
                    <AutoAwesomeOutlinedIcon sx={{ fontSize: 18 }} />
                    AI from Job Description
                  </ToggleButton>
                  <ToggleButton value="general">
                    <DescriptionOutlinedIcon sx={{ fontSize: 18 }} />
                    General Default
                  </ToggleButton>
                </ToggleButtonGroup>
              </Box>

              {mode === 'ai' ? (
                <>
                  <TextField
                    label="Paste Employer Job Description"
                    multiline
                    minRows={8}
                    maxRows={14}
                    fullWidth
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the full job post, required tech stack, role title, and company details here..."
                    helperText="The generator reads your live portfolio skills & work history from Neon DB and tailors the title & email body to this role."
                  />

                  <Button
                    variant="contained"
                    size="large"
                    fullWidth
                    disabled={generating || jobDescription.trim().length < 20}
                    onClick={() => void runGenerate('ai')}
                    startIcon={
                      generating ? (
                        <CircularProgress size={16} color="inherit" />
                      ) : (
                        <AutoAwesomeOutlinedIcon fontSize="small" />
                      )
                    }
                    sx={{
                      py: 1.25,
                      bgcolor: ADMIN_TOKENS.accent,
                      '&:hover': { bgcolor: ADMIN_TOKENS.accentDark },
                    }}
                  >
                    {generating ? 'Generating tailored email...' : 'Generate AI Title & Email'}
                  </Button>
                </>
              ) : (
                <>
                  <TextField
                    select
                    label="General Email Template"
                    fullWidth
                    size="small"
                    value={template}
                    onChange={(e) => handleTemplateChange(e.target.value as GeneralTemplateKey)}
                    helperText="Use when you have an employer email but no job description."
                  >
                    {GENERAL_TEMPLATES.map((opt) => (
                      <MenuItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </MenuItem>
                    ))}
                  </TextField>

                  <Button
                    variant="outlined"
                    fullWidth
                    disabled={generating}
                    onClick={() => void runGenerate('general', template)}
                    startIcon={<DescriptionOutlinedIcon fontSize="small" />}
                    sx={{
                      py: 1.1,
                      borderColor: ADMIN_TOKENS.accent,
                      color: ADMIN_TOKENS.accent,
                    }}
                  >
                    {generating ? 'Loading template...' : 'Reset to General Default'}
                  </Button>
                </>
              )}
            </Stack>
          </CardContent>
        </Card>

        {/* Right: Editable Generated Email + Send */}
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 1,
                mb: 2,
              }}
            >
              <Typography variant="h6">2. Review &amp; Send Email</Typography>
              <Chip
                size="small"
                label={PROVIDER_LABELS[lastProvider]}
                variant="outlined"
                sx={{ fontSize: '0.74rem' }}
              />
            </Box>

            {matchedSkills.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: 'block', mb: 0.75 }}
                >
                  Highlighted skills from your portfolio:
                </Typography>
                <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: 'wrap' }}>
                  {matchedSkills.map((skill) => (
                    <Chip
                      key={skill}
                      label={skill}
                      size="small"
                      sx={{
                        height: 22,
                        fontSize: '0.73rem',
                        bgcolor: 'rgba(24, 119, 242, 0.08)',
                        color: '#0C53B7',
                      }}
                    />
                  ))}
                </Stack>
              </Box>
            )}

            <Stack spacing={2.25}>
              <TextField
                label="Email Subject (Title)"
                required
                fullWidth
                size="small"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />

              <TextField
                label="Email Body"
                required
                fullWidth
                multiline
                minRows={13}
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />

              <Divider />

              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 1.5,
                }}
              >
                <Stack direction="row" spacing={1}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<ContentCopyOutlinedIcon fontSize="small" />}
                    onClick={() => void handleCopy()}
                  >
                    Copy
                  </Button>
                  <Button
                    component="a"
                    href={mailtoHref}
                    variant="outlined"
                    size="small"
                    startIcon={<OpenInNewOutlinedIcon fontSize="small" />}
                  >
                    Mail App
                  </Button>
                </Stack>

                <Button
                  variant="contained"
                  size="medium"
                  disabled={sending || !employerEmail.trim() || !subject.trim() || !body.trim()}
                  onClick={() => void handleSend()}
                  startIcon={
                    sending ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : (
                      <SendOutlinedIcon fontSize="small" />
                    )
                  }
                  sx={{
                    px: 3,
                    bgcolor: '#1C252E',
                    '&:hover': { bgcolor: '#2D3A46' },
                  }}
                >
                  {sending ? 'Sending...' : 'Send Email to Employer'}
                </Button>
              </Box>
            </Stack>
          </CardContent>
        </Card>
      </Box>

      {/* Sent Applications History */}
      <Card>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <HistoryOutlinedIcon sx={{ fontSize: 20, color: ADMIN_TOKENS.accent }} />
            <Typography variant="h6">Sent Applications ({history.length})</Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            History of emails sent from this composer so you never double-apply by mistake.
          </Typography>

          {history.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
              No applications sent yet. Paste an employer email above and click{' '}
              <strong>Send Email to Employer</strong>.
            </Typography>
          ) : (
            <Stack spacing={1.5}>
              {history.map((item) => (
                <Box
                  key={item.id}
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    border: `1px solid ${ADMIN_TOKENS.border}`,
                    bgcolor: '#FAFBFC',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 1.5,
                  }}
                >
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        {item.employerEmail}
                      </Typography>
                      <Chip
                        size="small"
                        label={item.mode === 'ai' ? 'AI Tailored' : 'General'}
                        sx={{
                          height: 20,
                          fontSize: '0.7rem',
                          bgcolor:
                            item.mode === 'ai'
                              ? ADMIN_TOKENS.accentSoft
                              : 'rgba(145, 158, 171, 0.16)',
                          color: item.mode === 'ai' ? ADMIN_TOKENS.accent : '#637381',
                        }}
                      />
                      <Typography
                        variant="caption"
                        sx={{ fontFamily: 'var(--font-mono)', color: '#919EAB' }}
                      >
                        {new Date(item.createdAt).toLocaleString()}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary" noWrap sx={{ mt: 0.25 }}>
                      {item.subject}
                    </Typography>
                  </Box>

                  <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                    <Button
                      size="small"
                      variant="text"
                      onClick={() => {
                        setSubject(item.subject);
                        setBody(item.body);
                        setToast({
                          open: true,
                          severity: 'info',
                          message: 'Loaded previous email into the editor.',
                        });
                      }}
                    >
                      Reuse
                    </Button>
                    <Tooltip title="Delete from history">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => void handleDeleteHistory(item.id)}
                      >
                        <DeleteOutlineOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </Box>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
