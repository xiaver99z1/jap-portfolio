'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { ensureSchema, getSql, isDatabaseConfigured } from '@/lib/db';
import {
  createSession,
  destroySession,
  getAdminUserCount,
  getCurrentAdmin,
  hashPassword,
  verifyPassword,
} from '@/lib/auth';
import { getPortfolioRecord, savePortfolioData } from '@/lib/portfolio';
import { defaultPortfolioData, type PortfolioData } from '@/data/resume';

export type AuthFormState = {
  error?: string;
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
    revalidatePath('/');
    revalidatePath('/admin');
    revalidatePath('/admin/cms');
    return { ok: true, updatedAt: result.updatedAt };
  } catch (error) {
    console.error('Failed to reset CMS content:', error);
    return { ok: false, error: 'Failed to reset content.' };
  }
}
