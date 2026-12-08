import 'server-only';
import crypto from 'crypto';
import { ensureSchema, getSql, isDatabaseConfigured } from './db';

export type AnalyticsRange = '7d' | '30d' | '90d' | 'all';

export type DailyVisitPoint = {
  day: string; // YYYY-MM-DD
  label: string; // e.g. Dec 8
  views: number;
  visitors: number;
};

export type BreakdownRow = {
  label: string;
  sublabel?: string;
  count: number;
  percentage: number;
};

export type RecentVisitRow = {
  id: number;
  path: string;
  countryCode: string;
  countryName: string;
  city: string | null;
  referrerHost: string;
  deviceType: string;
  browser: string;
  createdAt: string;
};

export type AnalyticsSummary = {
  range: AnalyticsRange;
  totalViews: number;
  uniqueVisitors: number;
  todayViews: number;
  last7DaysViews: number;
  dailySeries: DailyVisitPoint[];
  countries: BreakdownRow[];
  cities: BreakdownRow[];
  referrers: BreakdownRow[];
  devices: BreakdownRow[];
  browsers: BreakdownRow[];
  recentVisits: RecentVisitRow[];
};

const BOT_PATTERN =
  /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot|discordbot|linkedinbot|twitterbot|applebot|semrush|ahrefs|mj12bot|dotbot|petalbot|yandex|baidu|duckduckbot|headlesschrome|phantomjs|lighthouse|pagespeed|gtmetrix|pingdom|uptimerobot|statuscake|curl|wget|python-requests|axios|node-fetch|go-http-client|postman/i;

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });

export function isBotUserAgent(ua: string): boolean {
  if (!ua || ua.trim().length < 8) return true;
  return BOT_PATTERN.test(ua);
}

export function resolveCountryName(code: string): string {
  const normalized = code.trim().toUpperCase();
  if (!normalized || normalized === 'UNKNOWN' || normalized === 'XX' || normalized === 'T1') {
    return 'Unknown';
  }
  if (normalized === 'LOCAL') {
    return 'Local Dev';
  }
  try {
    return regionNames.of(normalized) ?? normalized;
  } catch {
    return normalized;
  }
}

export function parseDeviceType(ua: string): string {
  if (/ipad|tablet|playbook|silk/i.test(ua) || (/android/i.test(ua) && !/mobile/i.test(ua))) {
    return 'Tablet';
  }
  if (/mobi|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) {
    return 'Mobile';
  }
  return 'Desktop';
}

export function parseBrowser(ua: string): string {
  if (/edg\//i.test(ua)) return 'Edge';
  if (/opr\/|opera/i.test(ua)) return 'Opera';
  if (/firefox|fxios/i.test(ua)) return 'Firefox';
  if (/chrome|crios/i.test(ua) && !/edg\//i.test(ua)) return 'Chrome';
  if (/safari/i.test(ua) && !/chrome|crios/i.test(ua)) return 'Safari';
  return 'Other';
}

export function normalizeReferrer(referrer: string | undefined, currentHost: string): string {
  if (!referrer || !referrer.trim()) return 'Direct';
  try {
    const parsed = new URL(referrer);
    const refHost = parsed.hostname.replace(/^www\./, '').toLowerCase();
    const ownHost = currentHost.split(':')[0].replace(/^www\./, '').toLowerCase();
    if (!refHost || refHost === ownHost || refHost === 'localhost' || refHost === '127.0.0.1') {
      return 'Direct';
    }
    return refHost;
  } catch {
    return 'Direct';
  }
}

export function computeDailyVisitorHash(ip: string, userAgent: string, host: string): string {
  const todayUtc = new Date().toISOString().slice(0, 10);
  return crypto
    .createHash('sha256')
    .update(`${todayUtc}::${ip}::${userAgent}::${host}`)
    .digest('hex')
    .slice(0, 32);
}

export function decodeGeoHeader(value: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    return decodeURIComponent(trimmed);
  } catch {
    return trimmed;
  }
}

export async function recordPageView(input: {
  path: string;
  visitorHash: string;
  countryCode: string;
  city: string | null;
  referrerHost: string;
  deviceType: string;
  browser: string;
}): Promise<void> {
  if (!isDatabaseConfigured()) return;
  await ensureSchema();
  const sql = getSql();
  const countryName = resolveCountryName(input.countryCode);

  await sql`
    INSERT INTO page_views (
      path,
      visitor_hash,
      country_code,
      country_name,
      city,
      referrer_host,
      device_type,
      browser
    )
    VALUES (
      ${input.path},
      ${input.visitorHash},
      ${input.countryCode},
      ${countryName},
      ${input.city},
      ${input.referrerHost},
      ${input.deviceType},
      ${input.browser}
    )
  `;
}

function getRangeDays(range: AnalyticsRange): number | null {
  switch (range) {
    case '7d':
      return 7;
    case '30d':
      return 30;
    case '90d':
      return 90;
    case 'all':
      return null;
  }
}

function toBreakdown(
  rows: Array<{ label: string; sublabel?: string; count: number }>,
  total: number
): BreakdownRow[] {
  const denom = total || 1;
  return rows.map((row) => ({
    ...row,
    percentage: Math.round((row.count / denom) * 100),
  }));
}

function buildDailySeries(
  rawRows: Array<{ day: string; views: number; visitors: number }>,
  daysToShow: number
): DailyVisitPoint[] {
  const lookup = new Map(rawRows.map((r) => [r.day, r]));
  const result: DailyVisitPoint[] = [];
  const today = new Date();

  for (let i = daysToShow - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i));
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });
    const match = lookup.get(key);
    result.push({
      day: key,
      label,
      views: match ? Number(match.views) : 0,
      visitors: match ? Number(match.visitors) : 0,
    });
  }

  return result;
}

export async function getAnalyticsSummary(range: AnalyticsRange = '30d'): Promise<AnalyticsSummary> {
  const empty: AnalyticsSummary = {
    range,
    totalViews: 0,
    uniqueVisitors: 0,
    todayViews: 0,
    last7DaysViews: 0,
    dailySeries: buildDailySeries([], range === '7d' ? 7 : 14),
    countries: [],
    cities: [],
    referrers: [],
    devices: [],
    browsers: [],
    recentVisits: [],
  };

  if (!isDatabaseConfigured()) {
    return empty;
  }

  await ensureSchema();
  const sql = getSql();
  const days = getRangeDays(range);
  const sinceIso = days
    ? new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()
    : '1970-01-01T00:00:00.000Z';

  const [
    totalsRows,
    quickRows,
    dailyRows,
    countryRows,
    cityRows,
    referrerRows,
    deviceRows,
    browserRows,
    recentRows,
  ] = await Promise.all([
    sql`
      SELECT
        COUNT(*)::int AS total_views,
        COUNT(DISTINCT visitor_hash)::int AS unique_visitors
      FROM page_views
      WHERE created_at >= ${sinceIso}::timestamptz
    `,
    sql`
      SELECT
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '24 hours')::int AS today_views,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days')::int AS last_7_days
      FROM page_views
    `,
    sql`
      SELECT
        TO_CHAR(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day,
        COUNT(*)::int AS views,
        COUNT(DISTINCT visitor_hash)::int AS visitors
      FROM page_views
      WHERE created_at >= ${sinceIso}::timestamptz
      GROUP BY 1
      ORDER BY 1 ASC
    `,
    sql`
      SELECT
        country_name AS label,
        country_code AS sublabel,
        COUNT(*)::int AS count
      FROM page_views
      WHERE created_at >= ${sinceIso}::timestamptz
      GROUP BY country_name, country_code
      ORDER BY count DESC
      LIMIT 10
    `,
    sql`
      SELECT
        COALESCE(NULLIF(city, ''), 'Unknown City') AS label,
        country_name AS sublabel,
        COUNT(*)::int AS count
      FROM page_views
      WHERE created_at >= ${sinceIso}::timestamptz
        AND city IS NOT NULL
        AND city <> ''
      GROUP BY city, country_name
      ORDER BY count DESC
      LIMIT 8
    `,
    sql`
      SELECT
        referrer_host AS label,
        COUNT(*)::int AS count
      FROM page_views
      WHERE created_at >= ${sinceIso}::timestamptz
      GROUP BY referrer_host
      ORDER BY count DESC
      LIMIT 8
    `,
    sql`
      SELECT
        device_type AS label,
        COUNT(*)::int AS count
      FROM page_views
      WHERE created_at >= ${sinceIso}::timestamptz
      GROUP BY device_type
      ORDER BY count DESC
    `,
    sql`
      SELECT
        browser AS label,
        COUNT(*)::int AS count
      FROM page_views
      WHERE created_at >= ${sinceIso}::timestamptz
      GROUP BY browser
      ORDER BY count DESC
      LIMIT 6
    `,
    sql`
      SELECT
        id,
        path,
        country_code,
        country_name,
        city,
        referrer_host,
        device_type,
        browser,
        created_at
      FROM page_views
      ORDER BY created_at DESC
      LIMIT 20
    `,
  ]);

  const totalViews = Number(totalsRows[0]?.total_views ?? 0);
  const uniqueVisitors = Number(totalsRows[0]?.unique_visitors ?? 0);
  const todayViews = Number(quickRows[0]?.today_views ?? 0);
  const last7DaysViews = Number(quickRows[0]?.last_7_days ?? 0);

  const chartDays = range === '7d' ? 7 : range === '30d' ? 14 : 30;

  return {
    range,
    totalViews,
    uniqueVisitors,
    todayViews,
    last7DaysViews,
    dailySeries: buildDailySeries(
      dailyRows.map((r) => ({
        day: String(r.day),
        views: Number(r.views),
        visitors: Number(r.visitors),
      })),
      chartDays
    ),
    countries: toBreakdown(
      countryRows.map((r) => ({
        label: String(r.label),
        sublabel: String(r.sublabel),
        count: Number(r.count),
      })),
      totalViews
    ),
    cities: toBreakdown(
      cityRows.map((r) => ({
        label: String(r.label),
        sublabel: String(r.sublabel),
        count: Number(r.count),
      })),
      totalViews
    ),
    referrers: toBreakdown(
      referrerRows.map((r) => ({
        label: String(r.label),
        count: Number(r.count),
      })),
      totalViews
    ),
    devices: toBreakdown(
      deviceRows.map((r) => ({
        label: String(r.label),
        count: Number(r.count),
      })),
      totalViews
    ),
    browsers: toBreakdown(
      browserRows.map((r) => ({
        label: String(r.label),
        count: Number(r.count),
      })),
      totalViews
    ),
    recentVisits: recentRows.map((r) => ({
      id: Number(r.id),
      path: String(r.path),
      countryCode: String(r.country_code),
      countryName: String(r.country_name),
      city: r.city ? String(r.city) : null,
      referrerHost: String(r.referrer_host),
      deviceType: String(r.device_type),
      browser: String(r.browser),
      createdAt: new Date(r.created_at as string).toISOString(),
    })),
  };
}
