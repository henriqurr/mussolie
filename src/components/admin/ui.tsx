import type { Route } from 'next';
import Link from 'next/link';
import {
  cloneElement,
  isValidElement,
  type ComponentProps,
  type ReactNode,
} from 'react';

import { cn } from '@/lib/utils';

/** Compact controls for the admin panel: denser than the storefront, same palette. */

export const adminInput =
  'h-10 w-full rounded-md border border-line bg-white px-3 text-sm text-fg placeholder:text-fg-muted/60 focus:border-espresso focus:outline-none focus:ring-2 focus:ring-espresso/10 aria-invalid:border-bordo disabled:bg-areia';

export function AdminPageHeader({
  title,
  description,
  actions,
  back,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  back?: { href: Route; label: string };
}) {
  return (
    <div className='mb-8 flex flex-wrap items-end justify-between gap-4'>
      <div>
        {back ? (
          <Link
            href={back.href}
            className='mb-2 inline-block text-xs text-fg-muted hover:text-fg'>
            ← {back.label}
          </Link>
        ) : null}
        <h1 className='font-display text-2xl'>{title}</h1>
        {description ? (
          <p className='mt-1 text-sm text-fg-muted'>{description}</p>
        ) : null}
      </div>
      {actions ? <div className='flex flex-wrap gap-2'>{actions}</div> : null}
    </div>
  );
}

const buttonVariants = {
  primary: 'bg-espresso text-white hover:bg-cacau',
  danger: 'bg-bordo text-white hover:bg-bordo-500',
  secondary: 'border border-line bg-white text-fg hover:bg-areia',
  ghost: 'text-fg-muted hover:bg-areia hover:text-fg',
} as const;

export function adminButton(
  variant: keyof typeof buttonVariants = 'primary',
  className?: string
) {
  return cn(
    'inline-flex h-9 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50',
    buttonVariants[variant],
    className
  );
}

export function AdminButton({
  variant,
  className,
  ...props
}: ComponentProps<'button'> & { variant?: keyof typeof buttonVariants }) {
  return <button className={adminButton(variant, className)} {...props} />;
}

export function AdminLinkButton<T extends string>({
  variant,
  className,
  href,
  ...props
}: Omit<ComponentProps<typeof Link>, 'href'> & {
  variant?: keyof typeof buttonVariants;
  href: Route<T>;
}) {
  return (
    <Link href={href} className={adminButton(variant, className)} {...props} />
  );
}

export function Card({
  title,
  description,
  children,
  className,
}: {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn('rounded-lg border border-line bg-white p-6', className)}>
      {title ? (
        <header className='mb-5'>
          <h2 className='text-sm font-semibold'>{title}</h2>
          {description ? (
            <p className='mt-1 text-xs text-fg-muted'>{description}</p>
          ) : null}
        </header>
      ) : null}
      {children}
    </section>
  );
}

export function AdminField({
  label,
  name,
  error,
  hint,
  className,
  children,
}: {
  label: string;
  name: string;
  error?: string[];
  hint?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const invalid = Boolean(error?.length);
  const describedBy = invalid
    ? `${name}-error`
    : hint
      ? `${name}-hint`
      : undefined;
  const { required, control } = withFieldControl(
    children,
    describedBy,
    invalid
  );
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label
        htmlFor={name}
        className={cn(
          'text-xs font-medium',
          invalid ? 'text-bordo' : 'text-fg'
        )}>
        {label}
        {required && (
          <>
            <span aria-hidden='true' className='text-bordo'>
              {' *'}
            </span>
            <span className='sr-only'> (obrigatório)</span>
          </>
        )}
      </label>
      {control}
      {invalid ? (
        <p id={`${name}-error`} className='text-xs text-bordo'>
          {error?.[0]}
        </p>
      ) : (
        hint && (
          <p id={`${name}-hint`} className='text-xs text-fg-muted'>
            {hint}
          </p>
        )
      )}
    </div>
  );
}

function withFieldControl(
  children: ReactNode,
  describedBy: string | undefined,
  invalid: boolean
) {
  if (!isValidElement<FieldControlProps>(children)) {
    return { required: false, control: children };
  }
  const patch: FieldControlProps = {};
  if (describedBy) patch['aria-describedby'] = describedBy;
  if (invalid) patch['aria-invalid'] = true;
  return {
    required: Boolean(children.props.required),
    control: cloneElement(children, patch),
  };
}

export function AdminInput({
  className,
  error,
  ...props
}: ComponentProps<'input'> & { error?: string[] }) {
  return (
    <input
      id={props.id ?? props.name}
      aria-invalid={error?.length ? true : undefined}
      className={cn(adminInput, className)}
      {...props}
    />
  );
}

export function AdminTextarea({
  className,
  error,
  ...props
}: ComponentProps<'textarea'> & { error?: string[] }) {
  return (
    <textarea
      id={props.id ?? props.name}
      aria-invalid={error?.length ? true : undefined}
      className={cn(adminInput, 'h-auto min-h-20 py-2', className)}
      {...props}
    />
  );
}

export function AdminSelect({
  className,
  error,
  ...props
}: ComponentProps<'select'> & { error?: string[] }) {
  return (
    <select
      id={props.id ?? props.name}
      aria-invalid={error?.length ? true : undefined}
      className={cn(adminInput, 'cursor-pointer pr-8', className)}
      {...props}
    />
  );
}

export function AdminCheckbox({
  label,
  hint,
  ...props
}: ComponentProps<'input'> & { label: string; hint?: string }) {
  return (
    <label className='flex cursor-pointer items-start gap-3 text-sm'>
      <input
        type='checkbox'
        className='mt-0.5 size-4 accent-espresso'
        {...props}
      />
      <span>
        {label}
        {hint ? (
          <span className='block text-xs text-fg-muted'>{hint}</span>
        ) : null}
      </span>
    </label>
  );
}

export function StatusBadge({
  tone = 'neutral',
  children,
}: {
  tone?: 'neutral' | 'success' | 'warning' | 'danger';
  children: ReactNode;
}) {
  const tones = {
    neutral: 'bg-areia text-fg',
    success: 'bg-emerald-50 text-emerald-800',
    warning: 'bg-amber-50 text-amber-800',
    danger: 'bg-bordo-50 text-bordo',
  };
  return (
    <span
      className={cn(
        'inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium',
        tones[tone]
      )}>
      {children}
    </span>
  );
}

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className='overflow-x-auto rounded-lg border border-line bg-white'>
      <table className='w-full text-left text-sm'>{children}</table>
    </div>
  );
}

export function Th({
  children,
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <th
      className={cn(
        'border-b border-line bg-areia/50 px-4 py-3 text-xs font-medium text-fg-muted',
        className
      )}>
      {children}
    </th>
  );
}

export function Td({
  children,
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <td
      className={cn('border-b border-line px-4 py-3 align-middle', className)}>
      {children}
    </td>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className='rounded-lg border border-dashed border-line bg-white px-6 py-14 text-center text-sm text-fg-muted'>
      {children}
    </div>
  );
}

type FieldControlProps = {
  'required'?: boolean;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
};
