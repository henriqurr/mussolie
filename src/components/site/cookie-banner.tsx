'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';

import { Button } from '@/components/ui/button';
import { messages } from '@/i18n';

const KEY = 'mussoi-cookie-consent';
const listeners = new Set<() => void>();

function read() {
  try {
    const stored = localStorage.getItem(KEY);
    const value = legacyConsent(stored);
    if (value && value !== stored) localStorage.setItem(KEY, value);
    return value;
  } catch {
    return 'unavailable';
  }
}

function write(value: CookieConsent) {
  try {
    localStorage.setItem(KEY, value);
  } catch {
    // Storage blocked: the banner simply hides for this page view.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function CookieBanner() {
  // Server snapshot is "pending" so the banner never flashes for returning visitors.
  const consent = useSyncExternalStore(subscribe, read, () => 'pending');
  if (consent !== null) return null;

  return (
    <div
      role='region'
      aria-label={messages.cookie.regionLabel}
      className='fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-3xl animate-rise flex-col gap-4 border border-line bg-white p-5 shadow-[0_20px_50px_-20px_rgb(43_27_21/0.35)] sm:flex-row sm:items-center'>
      <p className='flex-1 text-sm text-fg-muted'>
        {messages.cookie.body}{' '}
        <Link
          href='/p/politica-de-privacidade'
          className='text-fg underline underline-offset-4'>
          {messages.cookie.privacy}
        </Link>
      </p>
      <div className='flex shrink-0 gap-2'>
        <Button
          size='sm'
          variant='outline'
          onClick={() => write(CookieConsent.Declined)}>
          {messages.cookie.decline}
        </Button>
        <Button
          size='sm'
          variant='primary'
          onClick={() => write(CookieConsent.Accepted)}>
          {messages.cookie.accept}
        </Button>
      </div>
    </div>
  );
}

function legacyConsent(value: string | null) {
  if (value === 'aceito') return CookieConsent.Accepted;
  if (value === 'recusado') return CookieConsent.Declined;
  return value;
}

enum CookieConsent {
  Accepted = 'accepted',
  Declined = 'declined',
}
