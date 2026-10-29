'use client';

import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  Children,
  useCallback,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

import { cn } from '@/lib/utils';

/** Horizontal carousel with a title row and prev/next controls (Verragio "Newly forged" layout). */
export function Carousel({
  title,
  children,
  slideClassName = 'basis-[78%] sm:basis-1/2 lg:basis-1/4',
  className,
}: {
  title?: ReactNode;
  children: ReactNode;
  slideClassName?: string;
  className?: string;
}) {
  const [viewportRef, api] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
  });
  // Read scroll state straight from Embla, re-rendering on its events.
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!api) return () => {};
      api.on('select', onChange).on('reInit', onChange);
      return () => {
        api.off('select', onChange).off('reInit', onChange);
      };
    },
    [api]
  );
  const canPrev = useSyncExternalStore(
    subscribe,
    () => api?.canScrollPrev() ?? false,
    () => false
  );
  const canNext = useSyncExternalStore(
    subscribe,
    () => api?.canScrollNext() ?? false,
    () => false
  );

  return (
    <div className={className}>
      <div className='mb-6 flex items-end justify-between gap-4'>
        {title}
        <div className='flex shrink-0 gap-2'>
          <ArrowButton
            label='Anterior'
            disabled={!canPrev}
            onClick={() => api?.scrollPrev()}>
            <ChevronLeft className='size-4' strokeWidth={1.25} />
          </ArrowButton>
          <ArrowButton
            label='Próximo'
            disabled={!canNext}
            onClick={() => api?.scrollNext()}>
            <ChevronRight className='size-4' strokeWidth={1.25} />
          </ArrowButton>
        </div>
      </div>
      <div ref={viewportRef} className='overflow-hidden'>
        <ul className='-ml-4 flex touch-pan-y'>
          {Children.map(children, (child) => (
            <li className={cn('min-w-0 shrink-0 grow-0 pl-4', slideClassName)}>
              {child}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ArrowButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type='button'
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className='flex size-9 items-center justify-center rounded-full border border-ink transition-colors hover:bg-ink hover:text-white disabled:border-line disabled:text-line disabled:hover:bg-transparent'>
      {children}
    </button>
  );
}
