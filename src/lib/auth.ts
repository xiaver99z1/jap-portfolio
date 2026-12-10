import 'server-only';
import { cache } from 'react';
import crypto from 'crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ensureSchema, getSql, isDatabaseConfigured } from './db';

const SESSION_COOKIE_NAME = 'jap_admin_session';
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;
const RESET_TOKEN_DURATION_MS = 30 * 60 * 1000;
const RESET_RATE_LIMIT_MS = 60 * 1000;

export type AdminUser = {
  id: number;
  email: string;
};

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }
  const [, salt, originalHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, original);
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function getAdminUserCount(): Promise<number> {
  if (!isDatabaseConfigured()) {
    return 0;
  }
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`SELECT COUNT(*)::int AS count FROM admin_users`;
  return Number(rows[0]?.count ?? 0);
}

export async function createSession(userId: number): Promise<void> {
  await ensureSchema();
  const sql = getSql();
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  await sql`
    INSERT INTO admin_sessions (user_id, token_hash, expires_at)
    VALUES (${userId}, ${tokenHash}, ${expiresAt.toISOString()})
  `;

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  });
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (rawToken && isDatabaseConfigured()) {
    try {
      await ensureSchema();
      const sql = getSql();
      await sql`DELETE FROM admin_sessions WHERE token_hash = ${hashToken(rawToken)}`;
    } catch (error) {
      console.error('Failed to delete session from DB:', error);
    }
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
}

export const getCurrentAdmin = cache(async (): Promise<AdminUser | null> => {
  if (!isDatabaseConfigured()) {
    return null;
  }
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) {
    return null;
  }

  try {
    await ensureSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT u.id, u.email
      FROM admin_sessions s
      INNER JOIN admin_users u ON u.id = s.user_id
      WHERE s.token_hash = ${hashToken(rawToken)}
        AND s.expires_at > NOW()
      LIMIT 1
    `;
    if (rows.length === 0) {
      return null;
    }
    return {
      id: Number(rows[0].id),
      email: String(rows[0].email),
    };
  } catch (error) {
    console.error('Failed to verify admin session:', error);
    return null;
  }
});

export async function requireAdminOrSetup(): Promise<
  | { status: 'no_db' }
  | { status: 'ok'; user: AdminUser }
> {
  if (!isDatabaseConfigured()) {
    return { status: 'no_db' };
  }

  const count = await getAdminUserCount();
  if (count === 0) {
    redirect('/admin/setup');
  }

  const user = await getCurrentAdmin();
  if (!user) {
    redirect('/admin/login');
  }

  return { status: 'ok', user };
}

export async function createPasswordResetToken(
  userId: number
): Promise<{ rateLimited: true } | { rateLimited: false; rawToken: string }> {
  await ensureSchema();
  const sql = getSql();

  const recentCutoff = new Date(Date.now() - RESET_RATE_LIMIT_MS).toISOString();
  const recent = await sql`
    SELECT id
    FROM password_reset_tokens
    WHERE user_id = ${userId}
      AND created_at > ${recentCutoff}::timestamptz
      AND used_at IS NULL
    LIMIT 1
  `;

  if (recent.length > 0) {
    return { rateLimited: true };
  }

  await sql`
    DELETE FROM password_reset_tokens
    WHERE user_id = ${userId} AND used_at IS NULL
  `;

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + RESET_TOKEN_DURATION_MS);

  await sql`
    INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
    VALUES (${userId}, ${tokenHash}, ${expiresAt.toISOString()})
  `;

  return { rateLimited: false, rawToken };
}

export async function verifyPasswordResetToken(
  rawToken: string
): Promise<{ userId: number; email: string } | null> {
  if (!rawToken || !isDatabaseConfigured()) {
    return null;
  }

  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT t.user_id, u.email
    FROM password_reset_tokens t
    INNER JOIN admin_users u ON u.id = t.user_id
    WHERE t.token_hash = ${hashToken(rawToken)}
      AND t.used_at IS NULL
      AND t.expires_at > NOW()
    LIMIT 1
  `;

  if (rows.length === 0) {
    return null;
  }

  return {
    userId: Number(rows[0].user_id),
    email: String(rows[0].email),
  };
}

export async function consumePasswordResetToken(
  rawToken: string,
  newPassword: string
): Promise<boolean> {
  if (!rawToken || !isDatabaseConfigured()) {
    return false;
  }

  await ensureSchema();
  const sql = getSql();

  const consumed = await sql`
    UPDATE password_reset_tokens
    SET used_at = NOW()
    WHERE token_hash = ${hashToken(rawToken)}
      AND used_at IS NULL
      AND expires_at > NOW()
    RETURNING user_id
  `;

  if (consumed.length === 0) {
    return false;
  }

  const userId = Number(consumed[0].user_id);
  const newHash = hashPassword(newPassword);

  await sql`
    UPDATE admin_users
    SET password_hash = ${newHash}
    WHERE id = ${userId}
  `;

  // Revoke all existing sessions after a password change
  await sql`
    DELETE FROM admin_sessions
    WHERE user_id = ${userId}
  `;

  return true;
}
