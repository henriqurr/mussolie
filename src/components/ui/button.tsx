import type { Route } from 'next';
import Link from 'next/link';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-sans text-sm font-normal tracking-wide whitespace-nowrap transition-colors duration-300 ease-(--ease-luxe) disabled:pointer-events-none disabled:opacity-50';

const variants = {
  'primary': 'bg-bordo text-white hover:bg-bordo-500',
  'dark': 'bg-ink text-white hover:bg-espresso',
  'outline':
    'border border-current text-current hover:bg-ink hover:text-white hover:border-ink',
  'light': 'bg-white text-ink hover:bg-areia',
  'outline-light':
    'border border-white/70 text-white hover:bg-white hover:text-ink',
  'ghost': 'text-current hover:bg-areia',
} as const;

const sizes = {
  sm: 'h-9 px-4 text-xs',
  md: 'h-11 px-6',
  lg: 'h-12 px-8',
  icon: 'size-10',
} as const;

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

export function buttonClasses({
  variant = 'outline',
  size = 'md',
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

type Variants = { variant?: ButtonVariant; size?: ButtonSize };

export function Button({
  variant,
  size,
  className,
  ...props
}: ComponentProps<'button'> & Variants) {
  return (
    <button
      className={buttonClasses({ variant, size, className })}
      {...props}
    />
  );
}

export function ButtonLink<T extends string>({
  variant,
  size,
  className,
  href,
  ...props
}: Omit<ComponentProps<typeof Link>, 'href'> & Variants & { href: Route<T> }) {
  return (
    <Link
      href={href}
      className={buttonClasses({ variant, size, className })}
      {...props}
    />
  );
}
