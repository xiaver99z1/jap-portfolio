import { NextRequest, NextResponse } from 'next/server';
import {
  hashClientIp,
  isTurnstileConfigured,
  verifySignedChallenge,
  verifyTurnstileToken,
} from '@/lib/captcha';
import {
  contactSubmissionSchema,
  isContactRateLimited,
  saveContactMessage,
} from '@/lib/messages';
import { getPortfolioData } from '@/lib/portfolio';
import { sendContactNotificationEmail } from '@/lib/mailer';

export const dynamic = 'force-dynamic';

function extractClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return (
    req.headers.get('cf-connecting-ip')?.trim() ||
    req.headers.get('x-real-ip')?.trim() ||
    'local'
  );
}

export async function POST(req: NextRequest) {
  let rawBody: Record<string, unknown>;
  try {
    rawBody = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request body.' }, { status: 400 });
  }

  // 1. Silent honeypot trap — bots that auto-fill hidden "website" field get a fake 200
  if (typeof rawBody.website === 'string' && rawBody.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  // 2. Per-IP rate limiting (hashed IP, zero PII stored)
  const clientIp = extractClientIp(req);
  const ipHash = hashClientIp(clientIp);
  try {
    const limited = await isContactRateLimited(ipHash);
    if (limited) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Too many messages sent recently. Please wait a few minutes before trying again.',
        },
        { status: 429 }
      );
    }
  } catch (error) {
    console.error('Contact rate-limit check failed:', error);
  }

  // 3. Validate form fields with Zod
  const parsed = contactSubmissionSchema.safeParse({
    name: rawBody.name,
    email: rawBody.email,
    company: rawBody.company,
    inquiryType: rawBody.inquiryType,
    budget: rawBody.budget,
    message: rawBody.message,
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? '');
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message ?? 'Please check the highlighted fields.',
        fieldErrors,
      },
      { status: 400 }
    );
  }

  // 4. Verify CAPTCHA (Cloudflare Turnstile if configured, otherwise HMAC-signed challenge)
  if (isTurnstileConfigured()) {
    const turnstileToken =
      typeof rawBody.turnstileToken === 'string' ? rawBody.turnstileToken : '';
    const check = await verifyTurnstileToken(turnstileToken, clientIp);
    if (!check.ok) {
      return NextResponse.json(
        { ok: false, error: check.error, fieldErrors: { captcha: check.error } },
        { status: 400 }
      );
    }
  } else {
    const captchaToken = typeof rawBody.captchaToken === 'string' ? rawBody.captchaToken : '';
    const captchaAnswer = typeof rawBody.captchaAnswer === 'string' ? rawBody.captchaAnswer : '';
    const check = verifySignedChallenge(captchaToken, captchaAnswer);
    if (!check.ok) {
      return NextResponse.json(
        { ok: false, error: check.error, fieldErrors: { captcha: check.error } },
        { status: 400 }
      );
    }
  }

  // 5. Persist in Neon PostgreSQL + email portfolio owner
  try {
    await saveContactMessage({
      ...parsed.data,
      ipHash,
    });
  } catch (error) {
    console.error('Failed to save contact message to Neon DB:', error);
  }

  const portfolio = await getPortfolioData();
  const recipientEmail = portfolio.profile.email || process.env.SMTP_USER?.trim();

  if (recipientEmail) {
    const mailResult = await sendContactNotificationEmail({
      toEmail: recipientEmail,
      ...parsed.data,
    });
    if (!mailResult.ok) {
      console.error('Failed to deliver contact notification email:', mailResult.error);
    }
  }

  return NextResponse.json({
    ok: true,
    message: 'Thanks for reaching out! Your message has been sent and I will reply shortly.',
  });
}
