import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export function Container({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8',
        className
      )}
      {...props}
    />
  );
}

export function SectionTitle({
  as: Tag = 'h2',
  className,
  ...props
}: ComponentProps<'h2'> & { as?: 'h1' | 'h2' | 'h3' }) {
  return (
    <Tag
      className={cn('heading-display text-lg sm:text-xl', className)}
      {...props}
    />
  );
}
