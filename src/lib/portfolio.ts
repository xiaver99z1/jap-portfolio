import 'server-only';
import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { z } from 'zod';
import { ensureSchema, getSql, isDatabaseConfigured } from './db';
import { CACHE_TAGS } from './constants';
import { defaultPortfolioData, type PortfolioData } from '@/data/resume';

export const portfolioDataSchema = z.object({
  profile: z.object({
    name: z.string().trim().min(1, 'Name is required'),
    title: z.string().trim().min(1, 'Title is required'),
    location: z.string().trim().min(1, 'Location is required'),
    email: z.string().trim().email('Valid email is required'),
    avatarUrl: z.string().trim().default('/profile.jpg'),
    summary: z.string().trim().min(1, 'Summary is required'),
  }),
  services: z.array(
    z.object({
      id: z.string().trim().min(1),
      title: z.string().trim().min(1, 'Service title is required'),
      description: z.string().trim().min(1, 'Service description is required'),
      examples: z.array(z.string().trim().min(1)),
    })
  ),
  experience: z.array(
    z.object({
      id: z.string().trim().min(1),
      company: z.string().trim().min(1, 'Company is required'),
      role: z.string().trim().min(1, 'Role is required'),
      period: z.string().trim().min(1, 'Period is required'),
      project: z.string().trim().min(1, 'Project is required'),
      url: z
        .string()
        .trim()
        .optional()
        .transform((v) => (v && v.length > 0 ? v : undefined)),
      summary: z.string().trim().min(1, 'Summary is required'),
      highlights: z.array(z.string().trim().min(1)),
      stack: z.array(z.string().trim().min(1)),
    })
  ),
  skillsTable: z.array(
    z.object({
      name: z.string().trim().min(1, 'Skill name is required'),
      category: z.string().trim().min(1, 'Category is required'),
      proficiency: z.number().int().min(1).max(5),
      years: z.string().trim().nullable(),
      lastUsed: z.string().trim().nullable(),
    })
  ),
  education: z.object({
    school: z.string().trim().min(1, 'School is required'),
    degree: z.string().trim().min(1, 'Degree is required'),
    location: z.string().trim().min(1, 'Location is required'),
    year: z.string().trim().min(1, 'Year is required'),
  }),
  contact: z.object({
    heading: z.string().trim().min(1, 'Contact heading is required'),
    description: z.string().trim().min(1, 'Contact description is required'),
  }),
});

export type PortfolioRecord = {
  data: PortfolioData;
  updatedAt: string | null;
  updatedBy: string | null;
  source: 'database' | 'default';
};

function mergeWithDefaults(raw: Partial<PortfolioData> | null | undefined): PortfolioData {
  if (!raw || typeof raw !== 'object') {
    return defaultPortfolioData;
  }
  return {
    profile: { ...defaultPortfolioData.profile, ...(raw.profile ?? {}) },
    services: Array.isArray(raw.services) ? raw.services : defaultPortfolioData.services,
    experience: Array.isArray(raw.experience) ? raw.experience : defaultPortfolioData.experience,
    skillsTable: Array.isArray(raw.skillsTable) ? raw.skillsTable : defaultPortfolioData.skillsTable,
    education: { ...defaultPortfolioData.education, ...(raw.education ?? {}) },
    contact: { ...defaultPortfolioData.contact, ...(raw.contact ?? {}) },
  };
}

export async function fetchPortfolioRecordUncached(): Promise<PortfolioRecord> {
  if (!isDatabaseConfigured()) {
    return {
      data: defaultPortfolioData,
      updatedAt: null,
      updatedBy: null,
      source: 'default',
    };
  }

  try {
    await ensureSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT data, updated_at, updated_by
      FROM portfolio_content
      WHERE id = 1
      LIMIT 1
    `;

    if (rows.length === 0) {
      const inserted = await sql`
        INSERT INTO portfolio_content (id, data, updated_by)
        VALUES (1, ${JSON.stringify(defaultPortfolioData)}::jsonb, 'seed')
        ON CONFLICT (id) DO NOTHING
        RETURNING data, updated_at, updated_by
      `;
      const row = inserted[0];
      return {
        data: defaultPortfolioData,
        updatedAt: row?.updated_at ? new Date(row.updated_at as string).toISOString() : null,
        updatedBy: (row?.updated_by as string | null) ?? 'seed',
        source: 'database',
      };
    }

    const row = rows[0];
    return {
      data: mergeWithDefaults(row.data as Partial<PortfolioData>),
      updatedAt: row.updated_at ? new Date(row.updated_at as string).toISOString() : null,
      updatedBy: (row.updated_by as string | null) ?? null,
      source: 'database',
    };
  } catch (error) {
    console.error('Failed to read portfolio content from Neon DB, falling back to defaults:', error);
    return {
      data: defaultPortfolioData,
      updatedAt: null,
      updatedBy: null,
      source: 'default',
    };
  }
}

const getCachedPortfolioRecord = unstable_cache(
  fetchPortfolioRecordUncached,
  ['portfolio-content-v1'],
  {
    tags: [CACHE_TAGS.PORTFOLIO],
    revalidate: 3600,
  }
);

// Per-request React.cache + cross-request Next.js Data Cache (invalidated immediately on CMS save)
export const getPortfolioRecord = cache(async (): Promise<PortfolioRecord> => {
  return getCachedPortfolioRecord();
});

export const getPortfolioData = cache(async (): Promise<PortfolioData> => {
  const record = await getPortfolioRecord();
  return record.data;
});

export async function savePortfolioData(
  data: PortfolioData,
  updatedBy: string
): Promise<{ updatedAt: string }> {
  await ensureSchema();
  const parsed = portfolioDataSchema.parse(data);
  const sql = getSql();
  const rows = await sql`
    INSERT INTO portfolio_content (id, data, updated_at, updated_by)
    VALUES (1, ${JSON.stringify(parsed)}::jsonb, NOW(), ${updatedBy})
    ON CONFLICT (id) DO UPDATE
    SET data = EXCLUDED.data,
        updated_at = NOW(),
        updated_by = EXCLUDED.updated_by
    RETURNING updated_at
  `;
  return {
    updatedAt: new Date(rows[0].updated_at as string).toISOString(),
  };
}
