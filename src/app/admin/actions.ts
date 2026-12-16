'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { CACHE_TAGS, PASSWORD_CONSTRAINTS, type MessageStatus } from '@/lib/constants';
import { ensureSchema, getSql, isDatabaseConfigured } from '@/lib/db';
import { deleteContactMessage, updateContactMessageStatus } from '@/lib/messages';
import {
  consumePasswordResetToken,
  createPasswordResetToken,
  createSession,
  destroySession,
  getAdminUserCount,
  getCurrentAdmin,
  hashPassword,
  verifyPassword,
} from '@/lib/auth';
import {
  isEmailProviderConfigured,
  sendJobApplicationEmail,
  sendPasswordResetEmail,
} from '@/lib/mailer';
import {
  fetchPortfolioRecordUncached,
  getPortfolioRecord,
  savePortfolioData,
} from '@/lib/portfolio';
import {
  buildGeneralApplicationEmail,
  deleteSentApplication,
  generateTailoredApplicationEmail,
  saveSentApplication,
  type GeneratedApplicationEmail,
  type GeneralTemplateKey,
  type SentApplicationRecord,
} from '@/lib/applications';
import { defaultPortfolioData, type PortfolioData } from '@/data/resume';

export type AuthFormState = {
  error?: string;
  success?: string;
  devResetUrl?: string;
  fieldErrors?: {
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
  };
};

const setupSchema = z
  .object({
    email: z.string().trim().email('Please enter a valid email address.'),
    password: z.string().min(8, 'Password must be at least 8 characters long.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Please enter your password.'),
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
});

const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(1, 'Missing reset token.'),
    password: z.string().min(8, 'Password must be at least 8 characters long.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required.'),
    newPassword: z
      .string()
      .min(
        PASSWORD_CONSTRAINTS.minLength,
        `New password must be at least ${PASSWORD_CONSTRAINTS.minLength} characters long.`
      )
      .regex(PASSWORD_CONSTRAINTS.letterRegex, 'New password must include at least one letter.')
      .regex(PASSWORD_CONSTRAINTS.numberRegex, 'New password must include at least one number.'),
    confirmPassword: z.string().min(1, 'Please confirm your new password.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: 'New password must be different from your current password.',
    path: ['newPassword'],
  });

async function resolveAppOrigin(): Promise<string> {
  const configured = (process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL)?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  const h = await headers();
  const host = h.get('x-forwarded-host') || h.get('host') || 'localhost:3000';
  const proto =
    h.get('x-forwarded-proto') ||
    (host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https');
  return `${proto}://${host}`;
}

export async function setupAdminAction(
  _prevState: AuthFormState | undefined,
  formData: FormData
): Promise<AuthFormState> {
  if (!isDatabaseConfigured()) {
    return { error: 'DATABASE_URL is not configured yet. Add your Neon connection string to .env.local.' };
  }

  const parsed = setupSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  });

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return { error: firstIssue?.message ?? 'Invalid input.' };
  }

  await ensureSchema();
  const existingCount = await getAdminUserCount();
  if (existingCount > 0) {
    redirect('/admin/login');
  }

  const email = parsed.data.email.toLowerCase();
  const passwordHash = hashPassword(parsed.data.password);
  const sql = getSql();

  const inserted = await sql`
    INSERT INTO admin_users (email, password_hash)
    SELECT ${email}, ${passwordHash}
    WHERE NOT EXISTS (SELECT 1 FROM admin_users)
    RETURNING id
  `;

  if (inserted.length === 0) {
    redirect('/admin/login');
  }

  const userId = Number(inserted[0].id);
  await createSession(userId);
  // Seed initial portfolio content from resume.ts defaults if empty
  await getPortfolioRecord();

  redirect('/admin');
}

export async function loginAdminAction(
  _prevState: AuthFormState | undefined,
  formData: FormData
): Promise<AuthFormState> {
  if (!isDatabaseConfigured()) {
    return { error: 'DATABASE_URL is not configured yet. Add your Neon connection string to .env.local.' };
  }

  const count = await getAdminUserCount();
  if (count === 0) {
    redirect('/admin/setup');
  }

  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid credentials.' };
  }

  await ensureSchema();
  const sql = getSql();
  const email = parsed.data.email.toLowerCase();

  const rows = await sql`
    SELECT id, password_hash
    FROM admin_users
    WHERE email = ${email}
    LIMIT 1
  `;

  if (rows.length === 0) {
    return { error: 'Invalid email or password.' };
  }

  const valid = verifyPassword(parsed.data.password, String(rows[0].password_hash));
  if (!valid) {
    return { error: 'Invalid email or password.' };
  }

  await createSession(Number(rows[0].id));
  redirect('/admin');
}

export async function logoutAdminAction(): Promise<void> {
  await destroySession();
  redirect('/admin/login');
}

export async function requestPasswordResetAction(
  _prevState: AuthFormState | undefined,
  formData: FormData
): Promise<AuthFormState> {
  if (!isDatabaseConfigured()) {
    return { error: 'DATABASE_URL is not configured yet.' };
  }

  const parsed = forgotPasswordSchema.safeParse({
    email: formData.get('email'),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Please enter a valid email address.' };
  }

  if (process.env.NODE_ENV === 'production' && !isEmailProviderConfigured()) {
    return {
      error:
        'Password reset email is not configured yet. Add RESEND_API_KEY, SENDGRID_API_KEY, or SMTP_* env variables in Vercel.',
    };
  }

  const genericMessage =
    'If an admin account exists for that email, a password reset link has been sent. Check your inbox and spam folder.';

  await ensureSchema();
  const sql = getSql();
  const email = parsed.data.email.toLowerCase();

  const rows = await sql`
    SELECT id, email
    FROM admin_users
    WHERE email = ${email}
    LIMIT 1
  `;

  if (rows.length === 0) {
    return { success: genericMessage };
  }

  const userId = Number(rows[0].id);
  const tokenResult = await createPasswordResetToken(userId);
  if (tokenResult.rateLimited) {
    return { success: genericMessage };
  }

  const origin = await resolveAppOrigin();
  const resetUrl = `${origin}/admin/reset-password?token=${encodeURIComponent(tokenResult.rawToken)}`;
  const mailResult = await sendPasswordResetEmail(String(rows[0].email), resetUrl);

  if (!mailResult.ok) {
    return { error: mailResult.error };
  }

  return {
    success: genericMessage,
    devResetUrl: mailResult.devResetUrl,
  };
}

export async function resetPasswordAction(
  _prevState: AuthFormState | undefined,
  formData: FormData
): Promise<AuthFormState> {
  if (!isDatabaseConfigured()) {
    return { error: 'DATABASE_URL is not configured yet.' };
  }

  const parsed = resetPasswordSchema.safeParse({
    token: formData.get('token'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  }

  const updated = await consumePasswordResetToken(parsed.data.token, parsed.data.password);
  if (!updated) {
    return {
      error: 'This password reset link is invalid or has expired. Please request a new one.',
    };
  }

  redirect('/admin/login?reset=success');
}

export async function changePasswordAction(
  _prevState: AuthFormState | undefined,
  formData: FormData
): Promise<AuthFormState> {
  if (!isDatabaseConfigured()) {
    return { error: 'DATABASE_URL is not configured.' };
  }

  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect('/admin/login');
  }

  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get('currentPassword'),
    newPassword: formData.get('newPassword'),
    confirmPassword: formData.get('confirmPassword'),
  });

  if (!parsed.success) {
    const fieldErrors: NonNullable<AuthFormState['fieldErrors']> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (
        (key === 'currentPassword' || key === 'newPassword' || key === 'confirmPassword') &&
        !fieldErrors[key]
      ) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      error: parsed.error.issues[0]?.message ?? 'Please check the highlighted fields.',
      fieldErrors,
    };
  }

  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT password_hash
    FROM admin_users
    WHERE id = ${admin.id}
    LIMIT 1
  `;

  if (rows.length === 0) {
    return { error: 'Account not found.' };
  }

  const matches = verifyPassword(parsed.data.currentPassword, String(rows[0].password_hash));
  if (!matches) {
    return {
      error: 'Your current password is incorrect.',
      fieldErrors: { currentPassword: 'Incorrect current password.' },
    };
  }

  const nextHash = hashPassword(parsed.data.newPassword);
  await sql`
    UPDATE admin_users
    SET password_hash = ${nextHash}
    WHERE id = ${admin.id}
  `;

  // Rotate sessions: revoke all old sessions and issue a fresh one for this device
  await sql`DELETE FROM admin_sessions WHERE user_id = ${admin.id}`;
  await createSession(admin.id);

  return { success: 'Your password has been updated successfully.' };
}

export type SaveCmsResult =
  | { ok: true; updatedAt: string }
  | { ok: false; error: string };

export async function saveCmsContentAction(payload: PortfolioData): Promise<SaveCmsResult> {
  if (!isDatabaseConfigured()) {
    return { ok: false, error: 'DATABASE_URL is not configured.' };
  }

  const admin = await getCurrentAdmin();
  if (!admin) {
    return { ok: false, error: 'Unauthorized. Please sign in again.' };
  }

  try {
    const result = await savePortfolioData(payload, admin.email);
    revalidateTag(CACHE_TAGS.PORTFOLIO, 'max');
    revalidatePath('/');
    revalidatePath('/admin');
    revalidatePath('/admin/cms');
    return { ok: true, updatedAt: result.updatedAt };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issue = error.issues[0];
      return {
        ok: false,
        error: issue ? `${issue.path.join('.')}: ${issue.message}` : 'Validation failed.',
      };
    }
    console.error('Failed to save CMS content:', error);
    return { ok: false, error: 'Failed to save changes to Neon DB.' };
  }
}

export async function resetCmsContentAction(): Promise<SaveCmsResult> {
  if (!isDatabaseConfigured()) {
    return { ok: false, error: 'DATABASE_URL is not configured.' };
  }

  const admin = await getCurrentAdmin();
  if (!admin) {
    return { ok: false, error: 'Unauthorized. Please sign in again.' };
  }

  try {
    const result = await savePortfolioData(defaultPortfolioData, admin.email);
    revalidateTag(CACHE_TAGS.PORTFOLIO, 'max');
    revalidatePath('/');
    revalidatePath('/admin');
    revalidatePath('/admin/cms');
    return { ok: true, updatedAt: result.updatedAt };
  } catch (error) {
    console.error('Failed to reset CMS content:', error);
    return { ok: false, error: 'Failed to reset content.' };
  }
}

export async function updateMessageStatusAction(
  id: number,
  status: MessageStatus
): Promise<{ ok: boolean; error?: string }> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return { ok: false, error: 'Unauthorized.' };
  }
  if (!['unread', 'read', 'archived'].includes(status)) {
    return { ok: false, error: 'Invalid status.' };
  }
  await updateContactMessageStatus(id, status);
  revalidatePath('/admin/messages');
  revalidatePath('/admin');
  return { ok: true };
}

export async function deleteMessageAction(
  id: number
): Promise<{ ok: boolean; error?: string }> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return { ok: false, error: 'Unauthorized.' };
  }
  await deleteContactMessage(id);
  revalidatePath('/admin/messages');
  revalidatePath('/admin');
  return { ok: true };
}

const generateApplicationSchema = z.object({
  mode: z.enum(['general', 'ai']),
  template: z.enum(['fullstack', 'freelance', 'automation']).default('fullstack'),
  portfolioUrl: z.string().trim().url('Please enter a valid portfolio URL (including https://).'),
  jobDescription: z.string().trim().optional().default(''),
});

const sendApplicationSchema = z.object({
  employerEmail: z.string().trim().email('Please enter a valid employer email address.'),
  subject: z.string().trim().min(3, 'Email subject is required.').max(200),
  body: z.string().trim().min(20, 'Email body must be at least 20 characters.').max(8000),
  portfolioUrl: z.string().trim().url('Please enter a valid portfolio URL.'),
  mode: z.enum(['general', 'ai']),
  jobDescription: z.string().trim().optional().default(''),
});

export type GenerateApplicationResult =
  | { ok: true; data: GeneratedApplicationEmail }
  | { ok: false; error: string };

export async function generateApplicationEmailAction(input: {
  mode: 'general' | 'ai';
  template?: GeneralTemplateKey;
  portfolioUrl: string;
  jobDescription?: string;
}): Promise<GenerateApplicationResult> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return { ok: false, error: 'Unauthorized. Please sign in again.' };
  }

  const parsed = generateApplicationSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  }

  if (parsed.data.mode === 'ai' && parsed.data.jobDescription.length < 20) {
    return {
      ok: false,
      error: 'Please paste a job description (at least 20 characters) or switch to General Default mode.',
    };
  }

  const { data: portfolio } = await fetchPortfolioRecordUncached();

  if (parsed.data.mode === 'general') {
    const result = buildGeneralApplicationEmail(
      portfolio,
      parsed.data.portfolioUrl,
      parsed.data.template
    );
    return { ok: true, data: result };
  }

  const result = await generateTailoredApplicationEmail(
    portfolio,
    parsed.data.portfolioUrl,
    parsed.data.jobDescription
  );
  return { ok: true, data: result };
}

export type SendApplicationResult =
  | { ok: true; record: SentApplicationRecord | null; provider: string }
  | { ok: false; error: string };

export async function sendApplicationEmailAction(input: {
  employerEmail: string;
  subject: string;
  body: string;
  portfolioUrl: string;
  mode: 'general' | 'ai';
  jobDescription?: string;
}): Promise<SendApplicationResult> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return { ok: false, error: 'Unauthorized. Please sign in again.' };
  }

  const parsed = sendApplicationSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'Please check all fields.' };
  }

  const { data: portfolio } = await fetchPortfolioRecordUncached();
  const mailResult = await sendJobApplicationEmail({
    toEmail: parsed.data.employerEmail,
    replyTo: portfolio.profile.email || admin.email,
    subject: parsed.data.subject,
    body: parsed.data.body,
  });

  if (!mailResult.ok) {
    return { ok: false, error: mailResult.error };
  }

  const record = await saveSentApplication({
    employerEmail: parsed.data.employerEmail,
    subject: parsed.data.subject,
    body: parsed.data.body,
    mode: parsed.data.mode,
    portfolioUrl: parsed.data.portfolioUrl,
    jobDescription: parsed.data.jobDescription,
  });

  revalidatePath('/admin/apply');
  return { ok: true, record, provider: mailResult.provider };
}

export async function deleteSentApplicationAction(
  id: number
): Promise<{ ok: boolean; error?: string }> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return { ok: false, error: 'Unauthorized.' };
  }
  await deleteSentApplication(id);
  revalidatePath('/admin/apply');
  return { ok: true };
}
