'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const DEDUPE_MS = 15_000;

export default function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) {
      return;
    }

    const key = `jap_pv_${pathname}`;
    const now = Date.now();
    try {
      const last = Number(window.sessionStorage.getItem(key) ?? 0);
      if (now - last < DEDUPE_MS) {
        return;
      }
      window.sessionStorage.setItem(key, String(now));
    } catch {
      // sessionStorage may be blocked in private browsing; continue gracefully
    }

    const payload = JSON.stringify({
      path: pathname,
      referrer: document.referrer || '',
    });

    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([payload], { type: 'application/json' });
      const queued = navigator.sendBeacon('/api/analytics/track', blob);
      if (queued) return;
    }

    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);

  return null;
}
