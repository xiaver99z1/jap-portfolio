import 'server-only';
import crypto from 'crypto';
import { CONTACT_LIMITS } from './constants';

const usedNonces = new Map<string, number>();

function getSigningSecret(): string {
  return (
    process.env.CAPTCHA_SECRET?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    'jap-portfolio-dev-captcha-secret'
  );
}

function pruneExpiredNonces(now: number) {
  if (usedNonces.size < 200) return;
  for (const [nonce, expiresAt] of usedNonces) {
    if (expiresAt <= now) usedNonces.delete(nonce);
  }
}

export function isTurnstileConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() &&
      process.env.TURNSTILE_SECRET_KEY?.trim()
  );
}

export function getTurnstileSiteKey(): string | null {
  return process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || null;
}

type ChallengePayload = {
  n: string; // nonce
  t: number; // issuedAt epoch ms
  h: string; // sha256(nonce::answer)
};

function signPayload(encoded: string): string {
  return crypto.createHmac('sha256', getSigningSecret()).update(encoded).digest('base64url');
}

function hashAnswer(nonce: string, answer: string): string {
  return crypto
    .createHash('sha256')
    .update(`${nonce}::${answer.trim()}`)
    .digest('hex')
    .slice(0, 32);
}

export function createSignedChallenge(): { question: string; token: string } {
  const useSubtraction = crypto.randomInt(0, 2) === 1;
  let a: number;
  let b: number;
  let answer: number;
  let question: string;

  if (useSubtraction) {
    a = crypto.randomInt(8, 20);
    b = crypto.randomInt(2, a - 1);
    answer = a - b;
    question = `${a} − ${b} = ?`;
  } else {
    a = crypto.randomInt(3, 15);
    b = crypto.randomInt(2, 12);
    answer = a + b;
    question = `${a} + ${b} = ?`;
  }

  const nonce = crypto.randomBytes(12).toString('hex');
  const payload: ChallengePayload = {
    n: nonce,
    t: Date.now(),
    h: hashAnswer(nonce, String(answer)),
  };

  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signPayload(encoded);

  return { question, token: `${encoded}.${sig}` };
}

export type CaptchaVerifyResult = { ok: true } | { ok: false; error: string };

export function verifySignedChallenge(token: string, answer: string): CaptchaVerifyResult {
  const trimmedToken = token.trim();
  const trimmedAnswer = answer.trim();
  if (!trimmedToken || !trimmedAnswer) {
    return { ok: false, error: 'Please solve the security verification challenge.' };
  }

  const parts = trimmedToken.split('.');
  if (parts.length !== 2) {
    return { ok: false, error: 'Invalid verification token. Please refresh the challenge.' };
  }

  const [encoded, providedSig] = parts;
  const expectedSig = signPayload(encoded);
  const sigA = Buffer.from(providedSig, 'utf8');
  const sigB = Buffer.from(expectedSig, 'utf8');
  if (sigA.length !== sigB.length || !crypto.timingSafeEqual(sigA, sigB)) {
    return { ok: false, error: 'Verification signature mismatch. Please refresh and try again.' };
  }

  let payload: ChallengePayload;
  try {
    payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as ChallengePayload;
  } catch {
    return { ok: false, error: 'Invalid verification challenge. Please refresh and try again.' };
  }

  const now = Date.now();
  pruneExpiredNonces(now);

  if (usedNonces.has(payload.n)) {
    return { ok: false, error: 'This verification challenge was already used. Please refresh.' };
  }

  const elapsed = now - payload.t;
  if (elapsed < CONTACT_LIMITS.minSubmitDelayMs) {
    return { ok: false, error: 'Submitted too quickly. Please take a moment and try again.' };
  }
  if (elapsed > CONTACT_LIMITS.captchaTtlMs) {
    return { ok: false, error: 'Verification expired. Please refresh the challenge and try again.' };
  }

  const candidateHash = hashAnswer(payload.n, trimmedAnswer);
  const hashA = Buffer.from(candidateHash, 'utf8');
  const hashB = Buffer.from(payload.h, 'utf8');
  if (hashA.length !== hashB.length || !crypto.timingSafeEqual(hashA, hashB)) {
    return { ok: false, error: 'Incorrect security answer. Please try again.' };
  }

  usedNonces.set(payload.n, payload.t + CONTACT_LIMITS.captchaTtlMs);
  return { ok: true };
}

export async function verifyTurnstileToken(
  token: string,
  remoteIp?: string
): Promise<CaptchaVerifyResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    return { ok: false, error: 'Turnstile is not configured.' };
  }
  if (!token.trim()) {
    return { ok: false, error: 'Please complete the CAPTCHA check.' };
  }

  try {
    const form = new URLSearchParams();
    form.set('secret', secret);
    form.set('response', token.trim());
    if (remoteIp && remoteIp !== 'local') {
      form.set('remoteip', remoteIp);
    }

    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: form,
    });

    const data = (await res.json()) as { success?: boolean };
    if (!data.success) {
      return { ok: false, error: 'CAPTCHA verification failed. Please try again.' };
    }
    return { ok: true };
  } catch (error) {
    console.error('Turnstile verification error:', error);
    return { ok: false, error: 'Unable to verify CAPTCHA right now. Please try again.' };
  }
}

export function hashClientIp(ip: string): string {
  return crypto
    .createHash('sha256')
    .update(`${ip}::contact::${getSigningSecret()}`)
    .digest('hex')
    .slice(0, 32);
}
