'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Button,
  Alert,
  Stack,
  IconButton,
  Tooltip,
  CircularProgress,
} from '@mui/material';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import {
  BUDGET_RANGES,
  CONTACT_LIMITS,
  INQUIRY_TYPES,
  type InquiryType,
} from '@/lib/constants';

type CaptchaState =
  | { mode: 'loading' }
  | { mode: 'challenge'; question: string; token: string }
  | { mode: 'turnstile'; siteKey: string }
  | { mode: 'error' };

type FieldErrors = Partial<
  Record<'name' | 'email' | 'company' | 'inquiryType' | 'budget' | 'message' | 'captcha', string>
>;

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: {
          sitekey: string;
          theme?: 'dark' | 'light' | 'auto';
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactForm() {
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [company, setCompany] = React.useState('');
  const [inquiryType, setInquiryType] = React.useState<InquiryType>('Full-time Role');
  const [budget, setBudget] = React.useState('');
  const [message, setMessage] = React.useState('');
  const [website, setWebsite] = React.useState(''); // honeypot
  const [captchaAnswer, setCaptchaAnswer] = React.useState('');
  const [turnstileToken, setTurnstileToken] = React.useState('');

  const [captcha, setCaptcha] = React.useState<CaptchaState>({ mode: 'loading' });
  const [fieldErrors, setFieldErrors] = React.useState<FieldErrors>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const turnstileContainerRef = React.useRef<HTMLDivElement>(null);
  const turnstileWidgetIdRef = React.useRef<string | undefined>(undefined);

  const fetchCaptchaChallenge = React.useCallback(async (): Promise<CaptchaState> => {
    try {
      const res = await fetch('/api/contact/captcha', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed');
      return (await res.json()) as
        | { mode: 'turnstile'; siteKey: string }
        | { mode: 'challenge'; question: string; token: string };
    } catch {
      return { mode: 'error' };
    }
  }, []);

  const loadCaptcha = React.useCallback(async () => {
    setCaptcha({ mode: 'loading' });
    setCaptchaAnswer('');
    setTurnstileToken('');
    const next = await fetchCaptchaChallenge();
    setCaptcha(next);
  }, [fetchCaptchaChallenge]);

  React.useEffect(() => {
    let active = true;
    void fetchCaptchaChallenge().then((next) => {
      if (active) setCaptcha(next);
    });
    return () => {
      active = false;
    };
  }, [fetchCaptchaChallenge]);

  // Mount Cloudflare Turnstile widget if configured
  React.useEffect(() => {
    if (captcha.mode !== 'turnstile') return;
    let cancelled = false;

    const mountWidget = () => {
      if (cancelled || !turnstileContainerRef.current || !window.turnstile) return;
      if (turnstileWidgetIdRef.current) {
        window.turnstile.remove(turnstileWidgetIdRef.current);
      }
      turnstileWidgetIdRef.current = window.turnstile.render(turnstileContainerRef.current, {
        sitekey: captcha.siteKey,
        theme: 'dark',
        callback: (token) => {
          setTurnstileToken(token);
          setFieldErrors((prev) => ({ ...prev, captcha: undefined }));
        },
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      });
    };

    if (window.turnstile) {
      mountWidget();
    } else {
      const scriptId = 'cf-turnstile-script';
      let script = document.getElementById(scriptId) as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement('script');
        script.id = scriptId;
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
      script.addEventListener('load', mountWidget);
      return () => {
        cancelled = true;
        script?.removeEventListener('load', mountWidget);
      };
    }

    return () => {
      cancelled = true;
      if (turnstileWidgetIdRef.current && window.turnstile) {
        window.turnstile.remove(turnstileWidgetIdRef.current);
        turnstileWidgetIdRef.current = undefined;
      }
    };
  }, [captcha]);

  const validateClient = (): FieldErrors => {
    const errors: FieldErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < CONTACT_LIMITS.nameMin) {
      errors.name = `Please enter at least ${CONTACT_LIMITS.nameMin} characters.`;
    } else if (trimmedName.length > CONTACT_LIMITS.nameMax) {
      errors.name = `Name must be under ${CONTACT_LIMITS.nameMax} characters.`;
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Please enter a valid work email address.';
    }

    if (company.trim().length > CONTACT_LIMITS.companyMax) {
      errors.company = `Company must be under ${CONTACT_LIMITS.companyMax} characters.`;
    }

    if (trimmedMessage.length < CONTACT_LIMITS.messageMin) {
      errors.message = `Please share at least ${CONTACT_LIMITS.messageMin} characters of details.`;
    } else if (trimmedMessage.length > CONTACT_LIMITS.messageMax) {
      errors.message = `Message must be under ${CONTACT_LIMITS.messageMax} characters.`;
    }

    if (captcha.mode === 'turnstile' && !turnstileToken) {
      errors.captcha = 'Please complete the CAPTCHA verification.';
    } else if (captcha.mode === 'challenge' && !captchaAnswer.trim()) {
      errors.captcha = 'Please answer the security question.';
    } else if (captcha.mode === 'error' || captcha.mode === 'loading') {
      errors.captcha = 'Security verification is still loading. Please refresh.';
    }

    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setFormError('Please review the highlighted fields before sending.');
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          company: company.trim(),
          inquiryType,
          budget,
          message: message.trim(),
          website,
          ...(captcha.mode === 'turnstile'
            ? { turnstileToken }
            : captcha.mode === 'challenge'
              ? { captchaToken: captcha.token, captchaAnswer: captchaAnswer.trim() }
              : {}),
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
        fieldErrors?: FieldErrors;
      };

      if (!res.ok || !data.ok) {
        setFormError(data.error ?? 'Unable to send your message. Please try again.');
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        // Refresh challenge if CAPTCHA failed
        if (data.fieldErrors?.captcha) {
          if (captcha.mode === 'turnstile' && window.turnstile && turnstileWidgetIdRef.current) {
            window.turnstile.reset(turnstileWidgetIdRef.current);
            setTurnstileToken('');
          } else if (captcha.mode === 'challenge') {
            void loadCaptcha();
          }
        }
        return;
      }

      setSuccessMessage(
        data.message ?? 'Thanks for reaching out! Your message has been sent.'
      );
      setName('');
      setEmail('');
      setCompany('');
      setInquiryType('Full-time Role');
      setBudget('');
      setMessage('');
      setCaptchaAnswer('');
      setTurnstileToken('');
      void loadCaptcha();
    } catch {
      setFormError('Network error while sending your message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (successMessage) {
    return (
      <Box
        sx={{
          maxWidth: 640,
          mx: 'auto',
          mb: 5,
          p: { xs: 3, sm: 4 },
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'secondary.main',
          borderRadius: 1.5,
          textAlign: 'center',
        }}
      >
        <CheckCircleOutlineOutlinedIcon
          sx={{ fontSize: 44, color: 'secondary.main', mb: 1.5 }}
        />
        <Typography variant="h4" sx={{ fontSize: '1.25rem', mb: 1 }}>
          Message Sent
        </Typography>
        <Typography sx={{ color: 'text.secondary', fontSize: '0.95rem', mb: 3 }}>
          {successMessage}
        </Typography>
        <Button
          variant="outlined"
          color="secondary"
          size="small"
          onClick={() => setSuccessMessage(null)}
        >
          Send another message
        </Button>
      </Box>
    );
  }

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      noValidate
      sx={{
        maxWidth: 680,
        mx: 'auto',
        mb: 5,
        p: { xs: 2.5, sm: 4 },
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1.5,
        textAlign: 'left',
      }}
    >
      <Typography
        sx={{
          fontFamily: 'var(--font-mono)',
          fontSize: '0.78rem',
          color: 'secondary.main',
          mb: 0.5,
        }}
      >
        {'> send --to=jap --inquiry'}
      </Typography>
      <Typography variant="h4" sx={{ fontSize: '1.2rem', mb: 2.5 }}>
        Get in Touch
      </Typography>

      {formError && (
        <Alert severity="error" sx={{ mb: 2.5 }}>
          {formError}
        </Alert>
      )}

      {/* Hidden Honeypot field (anti-bot trap) */}
      <Box
        sx={{
          position: 'absolute',
          left: '-9999px',
          width: 1,
          height: 1,
          overflow: 'hidden',
        }}
        aria-hidden="true"
      >
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </Box>

      <Stack spacing={2.25}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
            gap: 2,
          }}
        >
          <TextField
            label="Your Name"
            name="name"
            required
            fullWidth
            size="small"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
            }}
            error={Boolean(fieldErrors.name)}
            helperText={fieldErrors.name}
            placeholder="Jane Doe"
            autoComplete="name"
          />

          <TextField
            label="Work Email"
            name="email"
            type="email"
            required
            fullWidth
            size="small"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
            }}
            error={Boolean(fieldErrors.email)}
            helperText={fieldErrors.email}
            placeholder="jane@company.com"
            autoComplete="email"
          />
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
            gap: 2,
          }}
        >
          <TextField
            label="Company / Organization (optional)"
            name="company"
            fullWidth
            size="small"
            value={company}
            onChange={(e) => {
              setCompany(e.target.value);
              if (fieldErrors.company) setFieldErrors((p) => ({ ...p, company: undefined }));
            }}
            error={Boolean(fieldErrors.company)}
            helperText={fieldErrors.company}
            placeholder="Acme Corp"
            autoComplete="organization"
          />

          <TextField
            select
            label="Inquiry Type"
            name="inquiryType"
            required
            fullWidth
            size="small"
            value={inquiryType}
            onChange={(e) => setInquiryType(e.target.value as InquiryType)}
            error={Boolean(fieldErrors.inquiryType)}
            helperText={fieldErrors.inquiryType}
          >
            {INQUIRY_TYPES.map((type) => (
              <MenuItem key={type} value={type}>
                {type}
              </MenuItem>
            ))}
          </TextField>
        </Box>

        <TextField
          select
          label="Estimated Budget / Role Type (optional)"
          name="budget"
          fullWidth
          size="small"
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
        >
          <MenuItem value="">
            <em>Prefer not to specify</em>
          </MenuItem>
          {BUDGET_RANGES.map((range) => (
            <MenuItem key={range} value={range}>
              {range}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          label="Project or Role Details"
          name="message"
          required
          fullWidth
          multiline
          minRows={4}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (fieldErrors.message) setFieldErrors((p) => ({ ...p, message: undefined }));
          }}
          error={Boolean(fieldErrors.message)}
          helperText={
            fieldErrors.message ??
            `${message.trim().length} / ${CONTACT_LIMITS.messageMax} characters`
          }
          placeholder="Tell me about the role, project scope, timeline, or workflow you'd like to automate..."
        />

        {/* CAPTCHA / Spam Verification Box */}
        <Box
          sx={{
            p: 2,
            borderRadius: 1,
            bgcolor: 'background.default',
            border: '1px solid',
            borderColor: fieldErrors.captcha ? 'error.main' : 'divider',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.25 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <VerifiedUserOutlinedIcon sx={{ fontSize: 16, color: 'secondary.main' }} />
              <Typography
                sx={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.75rem',
                  color: 'text.secondary',
                }}
              >
                Spam verification
              </Typography>
            </Box>
            {captcha.mode !== 'turnstile' && (
              <Tooltip title="New verification question">
                <IconButton
                  size="small"
                  onClick={() => void loadCaptcha()}
                  aria-label="Refresh security challenge"
                  sx={{ color: 'text.secondary' }}
                >
                  <RefreshOutlinedIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>
            )}
          </Box>

          {captcha.mode === 'loading' && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, py: 0.5 }}>
              <CircularProgress size={16} color="secondary" />
              <Typography sx={{ fontSize: '0.82rem', color: 'text.secondary' }}>
                Loading security check...
              </Typography>
            </Box>
          )}

          {captcha.mode === 'error' && (
            <Typography sx={{ fontSize: '0.82rem', color: 'error.main' }}>
              Could not load verification. Click the refresh icon to retry.
            </Typography>
          )}

          {captcha.mode === 'turnstile' && <Box ref={turnstileContainerRef} />}

          {captcha.mode === 'challenge' && (
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              sx={{ alignItems: { sm: 'center' } }}
            >
              <Box
                sx={{
                  px: 2,
                  py: 0.9,
                  borderRadius: 1,
                  bgcolor: 'background.paper',
                  border: '1px solid',
                  borderColor: 'divider',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.95rem',
                  fontWeight: 600,
                  color: 'primary.main',
                  letterSpacing: '0.04em',
                  userSelect: 'none',
                  textAlign: 'center',
                  minWidth: 120,
                }}
              >
                {captcha.question}
              </Box>
              <TextField
                label="Your answer"
                name="captchaAnswer"
                required
                size="small"
                inputMode="numeric"
                value={captchaAnswer}
                onChange={(e) => {
                  setCaptchaAnswer(e.target.value);
                  if (fieldErrors.captcha) setFieldErrors((p) => ({ ...p, captcha: undefined }));
                }}
                error={Boolean(fieldErrors.captcha)}
                sx={{ flex: 1 }}
                placeholder="Enter result"
              />
            </Stack>
          )}

          {fieldErrors.captcha && (
            <Typography sx={{ mt: 1, fontSize: '0.78rem', color: 'error.main' }}>
              {fieldErrors.captcha}
            </Typography>
          )}
        </Box>

        <Button
          type="submit"
          variant="contained"
          color="primary"
          size="large"
          disabled={submitting || captcha.mode === 'loading'}
          startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : <SendOutlinedIcon />}
          sx={{ py: 1.25 }}
        >
          {submitting ? 'Sending message...' : 'Send Message'}
        </Button>
      </Stack>
    </Box>
  );
}
