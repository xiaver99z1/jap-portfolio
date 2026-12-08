import { NextRequest, NextResponse } from 'next/server';
import {
  computeDailyVisitorHash,
  decodeGeoHeader,
  isBotUserAgent,
  normalizeReferrer,
  parseBrowser,
  parseDeviceType,
  recordPageView,
} from '@/lib/analytics';
import { isDatabaseConfigured } from '@/lib/db';

export const dynamic = 'force-dynamic';

const LOOPBACK_IPS = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1', 'localhost', 'local']);

function extractClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const cfIp = req.headers.get('cf-connecting-ip')?.trim();
  if (cfIp) return cfIp;
  const realIp = req.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  return 'local';
}

export async function POST(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return new NextResponse(null, { status: 204 });
  }

  try {
    const ua = req.headers.get('user-agent') ?? '';
    if (isBotUserAgent(ua)) {
      return new NextResponse(null, { status: 204 });
    }

    let rawPath = '/';
    let rawReferrer = '';
    try {
      const text = await req.text();
      if (text) {
        const body = JSON.parse(text) as { path?: unknown; referrer?: unknown };
        if (typeof body.path === 'string') rawPath = body.path;
        if (typeof body.referrer === 'string') rawReferrer = body.referrer;
      }
    } catch {
      // Malformed body — ignore silently
      return new NextResponse(null, { status: 204 });
    }

    const path = rawPath.split('?')[0].slice(0, 120);
    if (!path.startsWith('/') || path.startsWith('/admin') || path.startsWith('/api')) {
      return new NextResponse(null, { status: 204 });
    }

    const host = req.headers.get('host') ?? '';
    const ip = extractClientIp(req);
    const isLocal = LOOPBACK_IPS.has(ip) || host.startsWith('localhost') || host.startsWith('127.0.0.1');

    const headerCountry =
      req.headers.get('x-vercel-ip-country') ??
      req.headers.get('cf-ipcountry') ??
      req.headers.get('cloudfront-viewer-country');

    const headerCity = decodeGeoHeader(
      req.headers.get('x-vercel-ip-city') ??
        req.headers.get('cf-ipcity') ??
        req.headers.get('cloudfront-viewer-city')
    );

    const countryCode = headerCountry
      ? headerCountry.trim().toUpperCase().slice(0, 8)
      : isLocal
        ? 'LOCAL'
        : 'UNKNOWN';

    const city = headerCity ?? (isLocal ? 'Localhost' : null);

    await recordPageView({
      path,
      visitorHash: computeDailyVisitorHash(ip, ua, host),
      countryCode,
      city,
      referrerHost: normalizeReferrer(rawReferrer || req.headers.get('referer') || '', host),
      deviceType: parseDeviceType(ua),
      browser: parseBrowser(ua),
    });
  } catch (error) {
    console.error('Analytics track error:', error);
  }

  return new NextResponse(null, { status: 204 });
}
