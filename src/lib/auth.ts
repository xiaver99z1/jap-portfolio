import 'server-only';
import crypto from 'crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ensureSchema, getSql, isDatabaseConfigured } from './db';

const SESSION_COOKIE_NAME = 'jap_admin_session';
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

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

export async function getCurrentAdmin(): Promise<AdminUser | null> {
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
}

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
