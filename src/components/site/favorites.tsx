'use client';

import { Heart } from 'lucide-react';
import { useSyncExternalStore } from 'react';

import { format, messages } from '@/i18n';
import { cn } from '@/lib/utils';

const KEY = 'mussoi-favoritos';
const EMPTY: string[] = [];
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: string[] } = {
  raw: null,
  value: EMPTY,
};

function read(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw !== cache.raw) {
      const parsed = raw ? JSON.parse(raw) : [];
      cache = {
        raw,
        value: Array.isArray(parsed)
          ? parsed.filter((s) => typeof s === 'string')
          : EMPTY,
      };
    }
    return cache.value;
  } catch {
    return EMPTY;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => event.key === KEY && listener();
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function toggleFavorite(slug: string) {
  const current = read();
  const next = current.includes(slug)
    ? current.filter((s) => s !== slug)
    : [...current, slug];
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage unavailable (private mode): favorites just won't persist.
  }
  listeners.forEach((listener) => listener());
}

/** Favorites live in this browser only; there are no customer accounts yet. */
export function useFavorites() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function FavoriteButton({
  slug,
  name,
  className,
}: {
  slug: string;
  name: string;
  className?: string;
}) {
  const favorites = useFavorites();
  const active = favorites.includes(slug);
  return (
    <button
      type='button'
      aria-pressed={active}
      aria-label={
        active
          ? format(messages.favorites.remove, { name })
          : format(messages.favorites.add, { name })
      }
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleFavorite(slug);
      }}
      className={cn(
        'flex size-9 items-center justify-center rounded-full transition-colors hover:bg-areia',
        className
      )}>
      <Heart
        className={cn(
          'size-4 transition-colors',
          active ? 'fill-bordo text-bordo' : 'text-fg'
        )}
        strokeWidth={1.25}
      />
    </button>
  );
}
