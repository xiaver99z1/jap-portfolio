import { NextResponse } from 'next/server';
import {
  createSignedChallenge,
  getTurnstileSiteKey,
  isTurnstileConfigured,
} from '@/lib/captcha';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (isTurnstileConfigured()) {
    return NextResponse.json(
      {
        mode: 'turnstile' as const,
        siteKey: getTurnstileSiteKey(),
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const challenge = createSignedChallenge();
  return NextResponse.json(
    {
      mode: 'challenge' as const,
      question: challenge.question,
      token: challenge.token,
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
