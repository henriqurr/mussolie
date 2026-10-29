'use client';

import { Check, ChevronDown, X } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { format, messages } from '@/i18n';
import { cn } from '@/lib/utils';

import { ShapeIcon } from '../shape-icon';

export type FilterOption = { value: string; label: string; swatch?: string };
export type FilterGroup = {
  param: string;
  label: string;
  options: FilterOption[];
  kind?: 'shape' | 'metal';
};

type Current = Record<string, string | undefined>;

function hrefWith(
  basePath: Route,
  current: Current,
  param: string,
  value: string | undefined
) {
  const params = new URLSearchParams();
  for (const [key, v] of Object.entries(current)) if (v) params.set(key, v);
  if (value) params.set(param, value);
  else params.delete(param);
  const query = params.toString();
  return (query ? `${basePath}?${query}` : basePath) as Route;
}

/** Filter + sort bar. State lives in the URL so filtered listings are shareable and cacheable. */
export function FilterBar({
  basePath,
  groups,
  sortOptions,
  current,
  total,
}: {
  basePath: Route;
  groups: FilterGroup[];
  sortOptions: FilterOption[];
  current: Current;
  total: number;
}) {
  const active = groups.flatMap((g) =>
    current[g.param]
      ? [
          {
            param: g.param,
            label:
              g.options.find((o) => o.value === current[g.param])?.label ??
              current[g.param],
          },
        ]
      : []
  );
  const sortLabel =
    sortOptions.find((o) => o.value === current.ordem)?.label ??
    sortOptions[0]?.label;

  return (
    <div className='border-y border-line'>
      <div className='flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3'>
        <div className='flex flex-wrap items-center gap-x-1 gap-y-1'>
          <span className='mr-2 text-xs text-fg-muted'>
            {messages.catalog.filterBy}
          </span>
          {groups
            .filter((g) => g.options.length > 0)
            .map((group) => (
              <Dropdown
                key={group.param}
                label={group.label}
                highlighted={Boolean(current[group.param])}>
                <ul
                  className={cn(
                    'p-2',
                    group.kind === 'shape'
                      ? 'grid w-max min-w-56 grid-cols-3 gap-2'
                      : 'min-w-52'
                  )}>
                  {group.options.map((option) => {
                    const selected = current[group.param] === option.value;
                    return (
                      <li key={option.value}>
                        <Link
                          href={hrefWith(
                            basePath,
                            current,
                            group.param,
                            selected ? undefined : option.value
                          )}
                          scroll={false}
                          className={cn(
                            'flex items-center gap-3 px-3 py-2 text-sm hover:bg-areia',
                            group.kind === 'shape' &&
                              'w-18 flex-col items-center gap-1 px-2 py-2 text-center text-[11px]',
                            selected && 'text-bordo'
                          )}>
                          {group.kind === 'shape' && (
                            <ShapeIcon
                              shape={option.value}
                              className='size-7'
                            />
                          )}
                          {group.kind === 'metal' && (
                            <span
                              className='size-4 rounded-full border border-line'
                              style={{ background: option.swatch }}
                              aria-hidden
                            />
                          )}
                          <span
                            className={cn(
                              group.kind !== 'shape' && 'flex-1',
                              group.kind === 'shape' && 'whitespace-nowrap'
                            )}>
                            {option.label}
                          </span>
                          {selected && group.kind !== 'shape' && (
                            <Check className='size-3.5' strokeWidth={1.5} />
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </Dropdown>
            ))}
        </div>
        <div className='flex items-center gap-4'>
          <span className='text-xs text-fg-muted'>
            {total}{' '}
            {total === 1 ? messages.catalog.piece : messages.catalog.pieces}
          </span>
          <Dropdown
            label={format(messages.catalog.sort, { label: sortLabel ?? '' })}
            align='right'>
            <ul className='min-w-48 p-2'>
              {sortOptions.map((option, index) => (
                <li key={option.value}>
                  <Link
                    href={hrefWith(
                      basePath,
                      current,
                      'ordem',
                      index === 0 ? undefined : option.value
                    )}
                    scroll={false}
                    className={cn(
                      'block px-3 py-2 text-sm hover:bg-areia',
                      (current.ordem ?? sortOptions[0].value) ===
                        option.value && 'text-bordo'
                    )}>
                    {option.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Dropdown>
        </div>
      </div>
      {active.length > 0 && (
        <div className='flex flex-wrap items-center gap-2 pb-3'>
          {active.map((a) => (
            <Link
              key={a.param}
              href={hrefWith(basePath, current, a.param, undefined)}
              scroll={false}
              className='inline-flex items-center gap-1.5 rounded-full bg-areia px-3 py-1 text-xs hover:bg-areia-200'>
              {a.label}
              <X
                className='size-3'
                strokeWidth={1.5}
                aria-label={messages.catalog.removeFilter}
              />
            </Link>
          ))}
          <Link
            href={
              (current.ordem
                ? `${basePath}?ordem=${current.ordem}`
                : basePath) as Route
            }
            scroll={false}
            className='text-xs underline underline-offset-4'>
            {messages.catalog.clearFilters}
          </Link>
        </div>
      )}
    </div>
  );
}

function Dropdown({
  label,
  children,
  highlighted,
  align = 'left',
}: {
  label: string;
  children: React.ReactNode;
  highlighted?: boolean;
  align?: 'left' | 'right';
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) =>
      event.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className='relative'>
      <button
        type='button'
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'flex items-center gap-1.5 px-3 py-2 text-sm hover:text-bordo',
          highlighted && 'text-bordo'
        )}>
        {label}
        <ChevronDown
          className={cn('size-3.5 transition-transform', open && 'rotate-180')}
          strokeWidth={1.25}
        />
      </button>
      {open && (
        <div
          onClick={(event) =>
            (event.target as HTMLElement).closest('a') && setOpen(false)
          }
          className={cn(
            'absolute top-full z-30 mt-1 w-max animate-pop border border-line bg-white shadow-[0_16px_40px_-20px_rgb(43_27_21/0.3)]',
            align === 'right' ? 'right-0' : 'left-0'
          )}>
          {children}
        </div>
      )}
    </div>
  );
}
