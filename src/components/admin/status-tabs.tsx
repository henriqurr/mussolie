import type { Route } from 'next';
import Link from 'next/link';

import { cn } from '@/lib/utils';

export function StatusTabs({
  base,
  current,
  options,
}: {
  base: Route;
  current: string;
  options: { value: string; label: string }[];
}) {
  return (
    <nav className='mb-4 flex flex-wrap gap-1' aria-label='Filtrar por status'>
      {[{ value: '', label: 'Todos' }, ...options].map((o) => (
        <Link
          key={o.value}
          href={(o.value ? `${base}?status=${o.value}` : base) as Route}
          className={cn(
            'rounded-full px-3 py-1.5 text-xs',
            current === o.value
              ? 'bg-espresso text-white'
              : 'bg-white text-fg-muted hover:text-fg'
          )}>
          {o.label}
        </Link>
      ))}
    </nav>
  );
}
