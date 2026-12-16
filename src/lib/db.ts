import 'server-only';
import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

let sqlClient: NeonQueryFunction<false, false> | null = null;
let schemaReadyPromise: Promise<void> | null = null;

export function getSql(): NeonQueryFunction<false, false> {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error('DATABASE_URL environment variable is not set.');
  }
  if (!sqlClient) {
    sqlClient = neon(url);
  }
  return sqlClient;
}

export async function ensureSchema(): Promise<void> {
  if (!isDatabaseConfigured()) {
    return;
  }
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      const sql = getSql();
      await sql`
        CREATE TABLE IF NOT EXISTS admin_users (
          id SERIAL PRIMARY KEY,
          email TEXT NOT NULL UNIQUE,
          password_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS admin_sessions (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
          token_hash TEXT NOT NULL UNIQUE,
          expires_at TIMESTAMPTZ NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS portfolio_content (
          id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_by TEXT
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS page_views (
          id BIGSERIAL PRIMARY KEY,
          path TEXT NOT NULL,
          visitor_hash TEXT NOT NULL,
          country_code TEXT NOT NULL DEFAULT 'UNKNOWN',
          country_name TEXT NOT NULL DEFAULT 'Unknown',
          city TEXT,
          referrer_host TEXT NOT NULL DEFAULT 'Direct',
          device_type TEXT NOT NULL DEFAULT 'Desktop',
          browser TEXT NOT NULL DEFAULT 'Other',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_page_views_created_at
        ON page_views (created_at DESC)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_page_views_country
        ON page_views (country_code)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS password_reset_tokens (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
          token_hash TEXT NOT NULL UNIQUE,
          expires_at TIMESTAMPTZ NOT NULL,
          used_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user_id
        ON password_reset_tokens (user_id)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS contact_messages (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          company TEXT,
          inquiry_type TEXT NOT NULL,
          budget TEXT,
          message TEXT NOT NULL,
          ip_hash TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'unread',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at
        ON contact_messages (created_at DESC)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_contact_messages_ip_created
        ON contact_messages (ip_hash, created_at DESC)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS sent_applications (
          id SERIAL PRIMARY KEY,
          employer_email TEXT NOT NULL,
          subject TEXT NOT NULL,
          body TEXT NOT NULL,
          mode TEXT NOT NULL DEFAULT 'general',
          portfolio_url TEXT NOT NULL,
          job_description TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_sent_applications_created_at
        ON sent_applications (created_at DESC)
      `;
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}
