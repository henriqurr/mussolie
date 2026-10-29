'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';

import { Button } from '@/components/ui/button';

const KEY = 'mussoi-cookie-consent';
const listeners = new Set<() => void>();

function read() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return 'unavailable';
  }
}

function write(value: 'aceito' | 'recusado') {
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
      aria-label='Aviso de cookies'
      className='fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-3xl animate-rise flex-col gap-4 border border-line bg-white p-5 shadow-[0_20px_50px_-20px_rgb(43_27_21/0.35)] sm:flex-row sm:items-center'>
      <p className='flex-1 text-sm text-fg-muted'>
        Usamos cookies essenciais para a sacola e, com sua permissão, cookies de
        medição para melhorar o site.{' '}
        <Link
          href='/p/politica-de-privacidade'
          className='text-fg underline underline-offset-4'>
          Política de privacidade
        </Link>
      </p>
      <div className='flex shrink-0 gap-2'>
        <Button size='sm' variant='outline' onClick={() => write('recusado')}>
          Recusar
        </Button>
        <Button size='sm' variant='primary' onClick={() => write('aceito')}>
          Aceitar
        </Button>
      </div>
    </div>
  );
}
