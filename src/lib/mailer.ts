import 'server-only';
import nodemailer from 'nodemailer';

export type MailSendResult =
  | { ok: true; provider: 'resend' | 'sendgrid' | 'smtp' | 'console-dev'; devResetUrl?: string }
  | { ok: false; error: string };

export function isEmailProviderConfigured(): boolean {
  if (process.env.RESEND_API_KEY?.trim()) return true;
  if (process.env.SENDGRID_API_KEY?.trim()) return true;
  if (process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim()) {
    return true;
  }
  return false;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

type SendEmailParams = {
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
  devLogNote?: string;
  devResetUrl?: string;
};

async function sendEmail({
  to,
  replyTo,
  subject,
  text,
  html,
  devLogNote,
  devResetUrl,
}: SendEmailParams): Promise<MailSendResult> {
  // 1. Resend API
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    const from = process.env.EMAIL_FROM?.trim() || 'JAP.dev <onboarding@resend.dev>';
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        ...(replyTo ? { reply_to: replyTo } : {}),
        subject,
        html,
        text,
      }),
    });

    if (!res.ok) {
      const details = await res.text().catch(() => '');
      console.error('Resend email error:', res.status, details);
      return { ok: false, error: 'Failed to send email via Resend.' };
    }
    return { ok: true, provider: 'resend' };
  }

  // 2. SendGrid API
  const sendgridKey = process.env.SENDGRID_API_KEY?.trim();
  if (sendgridKey) {
    const fromEmail = process.env.EMAIL_FROM?.trim() || to;
    const res = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${sendgridKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: to }] }],
        from: { email: fromEmail },
        ...(replyTo ? { reply_to: { email: replyTo } } : {}),
        subject,
        content: [
          { type: 'text/plain', value: text },
          { type: 'text/html', value: html },
        ],
      }),
    });

    if (!res.ok) {
      const details = await res.text().catch(() => '');
      console.error('SendGrid email error:', res.status, details);
      return { ok: false, error: 'Failed to send email via SendGrid.' };
    }
    return { ok: true, provider: 'sendgrid' };
  }

  // 3. SMTP (defaults to Gmail when only SMTP_USER & SMTP_PASS are set)
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.replace(/\s+/g, '');
  if (smtpUser && smtpPass) {
    const smtpHost = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
    const port = Number(process.env.SMTP_PORT || 465);
    const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465;
    const from = process.env.EMAIL_FROM?.trim() || `JAP.dev <${smtpUser}>`;

    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port,
        secure,
        auth: { user: smtpUser, pass: smtpPass },
      });
      await transporter.sendMail({
        from,
        to,
        ...(replyTo ? { replyTo } : {}),
        subject,
        text,
        html,
      });
      return { ok: true, provider: 'smtp' };
    } catch (error) {
      console.error('SMTP email error:', error);
      return {
        ok: false,
        error: 'Failed to send email via SMTP. Check SMTP_USER and SMTP_PASS.',
      };
    }
  }

  // 4. Dev fallback (never active in production)
  if (process.env.NODE_ENV !== 'production') {
    console.info(`\n[DEV EMAIL] To: ${to} | Subject: ${subject}\n${devLogNote ?? text}\n`);
    return { ok: true, provider: 'console-dev', devResetUrl };
  }

  return {
    ok: false,
    error:
      'Email provider is not configured. Add SMTP_USER/SMTP_PASS, RESEND_API_KEY, or SENDGRID_API_KEY to your environment.',
  };
}

function buildResetEmailContent(resetUrl: string) {
  const subject = 'Reset your JAP.dev Admin password';
  const text = [
    'You requested a password reset for your JAP.dev Portfolio Admin account.',
    '',
    'Open the link below to set a new password (expires in 30 minutes):',
    resetUrl,
    '',
    'If you did not request this, you can safely ignore this email.',
  ].join('\n');

  const safeUrl = escapeHtml(resetUrl);
  const html = `
<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:0;background-color:#F4F6F8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1C252E;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E5E7EB;">
            <tr>
              <td style="background:#0B1220;padding:24px 32px;">
                <span style="font-size:18px;font-weight:700;color:#E7ECF3;letter-spacing:-0.02em;">
                  JAP<span style="color:#D9A441;">.</span>dev
                </span>
                <span style="display:block;font-size:12px;color:#4FD1C5;margin-top:4px;font-family:monospace;">
                  admin password reset
                </span>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <h1 style="margin:0 0 12px;font-size:20px;font-weight:700;color:#1C252E;">
                  Reset your password
                </h1>
                <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#637381;">
                  We received a request to reset the password for your portfolio admin account.
                  Click the button below to choose a new password. This link expires in <strong>30 minutes</strong>.
                </p>
                <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 24px;">
                  <tr>
                    <td style="border-radius:8px;background:#5E35B1;">
                      <a href="${safeUrl}" style="display:inline-block;padding:12px 24px;font-size:14px;font-weight:600;color:#FFFFFF;text-decoration:none;">
                        Reset Password
                      </a>
                    </td>
                  </tr>
                </table>
                <p style="margin:0 0 8px;font-size:12px;color:#637381;">
                  Or copy and paste this link into your browser:
                </p>
                <p style="margin:0 0 24px;font-size:12px;word-break:break-all;color:#1877F2;">
                  <a href="${safeUrl}" style="color:#1877F2;">${safeUrl}</a>
                </p>
                <p style="margin:0;font-size:12px;color:#919EAB;border-top:1px solid #EEF2F6;padding-top:16px;">
                  If you didn't request a password reset, you can safely ignore this email.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`.trim();

  return { subject, text, html };
}

export async function sendPasswordResetEmail(
  toEmail: string,
  resetUrl: string
): Promise<MailSendResult> {
  const { subject, text, html } = buildResetEmailContent(resetUrl);
  return sendEmail({
    to: toEmail,
    subject,
    text,
    html,
    devLogNote: `Reset URL: ${resetUrl}`,
    devResetUrl: resetUrl,
  });
}

export type ContactEmailPayload = {
  toEmail: string;
  name: string;
  email: string;
  company?: string;
  inquiryType: string;
  budget?: string;
  message: string;
};

export async function sendContactNotificationEmail(
  payload: ContactEmailPayload
): Promise<MailSendResult> {
  const subject = `[Portfolio Inquiry] ${payload.inquiryType} from ${payload.name}`;
  const text = [
    `New employer / client inquiry from your portfolio:`,
    '',
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    payload.company ? `Company: ${payload.company}` : null,
    `Inquiry Type: ${payload.inquiryType}`,
    payload.budget ? `Budget / Rate: ${payload.budget}` : null,
    '',
    'Message:',
    payload.message,
  ]
    .filter((line): line is string => line !== null)
    .join('\n');

  const safeName = escapeHtml(payload.name);
  const safeEmail = escapeHtml(payload.email);
  const safeCompany = payload.company ? escapeHtml(payload.company) : '—';
  const safeType = escapeHtml(payload.inquiryType);
  const safeBudget = payload.budget ? escapeHtml(payload.budget) : '—';
  const safeMessage = escapeHtml(payload.message).replace(/\n/g, '<br />');

  const html = `
<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:0;background-color:#F4F6F8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1C252E;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E5E7EB;">
            <tr>
              <td style="background:#0B1220;padding:24px 32px;">
                <span style="font-size:18px;font-weight:700;color:#E7ECF3;letter-spacing:-0.02em;">
                  JAP<span style="color:#D9A441;">.</span>dev
                </span>
                <span style="display:block;font-size:12px;color:#4FD1C5;margin-top:4px;font-family:monospace;">
                  new portfolio inquiry
                </span>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 32px;">
                <h1 style="margin:0 0 16px;font-size:20px;font-weight:700;color:#1C252E;">
                  ${safeType}
                </h1>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 20px;background:#F8FAFC;border-radius:10px;border:1px solid #EEF2F6;font-size:13px;">
                  <tr>
                    <td style="padding:10px 14px;color:#637381;width:120px;">From</td>
                    <td style="padding:10px 14px;font-weight:600;color:#1C252E;">${safeName}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 14px;color:#637381;border-top:1px solid #EEF2F6;">Email</td>
                    <td style="padding:10px 14px;border-top:1px solid #EEF2F6;"><a href="mailto:${safeEmail}" style="color:#1877F2;">${safeEmail}</a></td>
                  </tr>
                  <tr>
                    <td style="padding:10px 14px;color:#637381;border-top:1px solid #EEF2F6;">Company</td>
                    <td style="padding:10px 14px;border-top:1px solid #EEF2F6;">${safeCompany}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 14px;color:#637381;border-top:1px solid #EEF2F6;">Budget / Rate</td>
                    <td style="padding:10px 14px;border-top:1px solid #EEF2F6;">${safeBudget}</td>
                  </tr>
                </table>
                <div style="font-size:13px;font-weight:600;color:#637381;margin-bottom:8px;">Message</div>
                <div style="padding:16px;background:#FAFBFC;border:1px solid #EEF2F6;border-radius:10px;font-size:14px;line-height:1.65;color:#1C252E;">
                  ${safeMessage}
                </div>
                <p style="margin:20px 0 0;font-size:12px;color:#919EAB;">
                  Hit Reply directly to respond to ${safeName} (${safeEmail}).
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`.trim();

  return sendEmail({
    to: payload.toEmail,
    replyTo: payload.email,
    subject,
    text,
    html,
  });
}

export async function sendJobApplicationEmail(payload: {
  toEmail: string;
  replyTo?: string;
  subject: string;
  body: string;
}): Promise<MailSendResult> {
  const safeParagraphs = payload.body
    .trim()
    .split(/\n{2,}/)
    .map((block) => {
      const linked = escapeHtml(block)
        .replace(
          /(https?:\/\/[^\s<]+)/g,
          '<a href="$1" style="color:#1877F2;text-decoration:underline;">$1</a>'
        )
        .replace(/\n/g, '<br />');
      return `<p style="margin:0 0 14px;line-height:1.65;">${linked}</p>`;
    })
    .join('');

  const html = `
<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:14px;color:#1C252E;background:#FFFFFF;">
    <div style="max-width:640px;">
      ${safeParagraphs}
    </div>
  </body>
</html>`.trim();

  return sendEmail({
    to: payload.toEmail,
    replyTo: payload.replyTo,
    subject: payload.subject,
    text: payload.body,
    html,
  });
}
