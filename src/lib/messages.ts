import 'server-only';
import { cache } from 'react';
import { z } from 'zod';
import { ensureSchema, getSql, isDatabaseConfigured } from './db';
import {
  BUDGET_RANGES,
  CONTACT_LIMITS,
  INQUIRY_TYPES,
  type MessageStatus,
} from './constants';

export const contactSubmissionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(CONTACT_LIMITS.nameMin, `Name must be at least ${CONTACT_LIMITS.nameMin} characters.`)
    .max(CONTACT_LIMITS.nameMax, `Name must be under ${CONTACT_LIMITS.nameMax} characters.`),
  email: z.string().trim().email('Please enter a valid work email address.').max(160),
  company: z
    .string()
    .trim()
    .max(CONTACT_LIMITS.companyMax, `Company must be under ${CONTACT_LIMITS.companyMax} characters.`)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  inquiryType: z.enum(INQUIRY_TYPES, {
    error: 'Please select an inquiry type.',
  }),
  budget: z
    .enum(BUDGET_RANGES)
    .optional()
    .or(z.literal(''))
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  message: z
    .string()
    .trim()
    .min(
      CONTACT_LIMITS.messageMin,
      `Please provide at least ${CONTACT_LIMITS.messageMin} characters of details.`
    )
    .max(
      CONTACT_LIMITS.messageMax,
      `Message must be under ${CONTACT_LIMITS.messageMax} characters.`
    ),
});

export type ContactMessageRecord = {
  id: number;
  name: string;
  email: string;
  company: string | null;
  inquiryType: string;
  budget: string | null;
  message: string;
  status: MessageStatus;
  createdAt: string;
};

export async function isContactRateLimited(ipHash: string): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  await ensureSchema();
  const sql = getSql();

  const rows = await sql`
    SELECT
      COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '15 minutes')::int AS recent_15m,
      COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '24 hours')::int AS recent_24h
    FROM contact_messages
    WHERE ip_hash = ${ipHash}
  `;

  const count15m = Number(rows[0]?.recent_15m ?? 0);
  const count24h = Number(rows[0]?.recent_24h ?? 0);
  return count15m >= CONTACT_LIMITS.rateLimit15m || count24h >= CONTACT_LIMITS.rateLimit24h;
}

export async function saveContactMessage(input: {
  name: string;
  email: string;
  company?: string;
  inquiryType: string;
  budget?: string;
  message: string;
  ipHash: string;
}): Promise<number | null> {
  if (!isDatabaseConfigured()) return null;
  await ensureSchema();
  const sql = getSql();

  const rows = await sql`
    INSERT INTO contact_messages (
      name,
      email,
      company,
      inquiry_type,
      budget,
      message,
      ip_hash
    )
    VALUES (
      ${input.name},
      ${input.email},
      ${input.company ?? null},
      ${input.inquiryType},
      ${input.budget ?? null},
      ${input.message},
      ${input.ipHash}
    )
    RETURNING id
  `;

  return rows[0]?.id ? Number(rows[0].id) : null;
}

export async function listContactMessages(): Promise<ContactMessageRecord[]> {
  if (!isDatabaseConfigured()) return [];
  await ensureSchema();
  const sql = getSql();

  const rows = await sql`
    SELECT id, name, email, company, inquiry_type, budget, message, status, created_at
    FROM contact_messages
    ORDER BY created_at DESC
    LIMIT 100
  `;

  return rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    email: String(r.email),
    company: r.company ? String(r.company) : null,
    inquiryType: String(r.inquiry_type),
    budget: r.budget ? String(r.budget) : null,
    message: String(r.message),
    status: (r.status as MessageStatus) || 'unread',
    createdAt: new Date(r.created_at as string).toISOString(),
  }));
}

export const getUnreadMessageCount = cache(async (): Promise<number> => {
  if (!isDatabaseConfigured()) return 0;
  try {
    await ensureSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT COUNT(*)::int AS count
      FROM contact_messages
      WHERE status = 'unread'
    `;
    return Number(rows[0]?.count ?? 0);
  } catch {
    return 0;
  }
});

export async function updateContactMessageStatus(
  id: number,
  status: MessageStatus
): Promise<void> {
  if (!isDatabaseConfigured()) return;
  await ensureSchema();
  const sql = getSql();
  await sql`
    UPDATE contact_messages
    SET status = ${status}
    WHERE id = ${id}
  `;
}

export async function deleteContactMessage(id: number): Promise<void> {
  if (!isDatabaseConfigured()) return;
  await ensureSchema();
  const sql = getSql();
  await sql`
    DELETE FROM contact_messages
    WHERE id = ${id}
  `;
}
