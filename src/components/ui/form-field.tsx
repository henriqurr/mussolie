import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils';

export const inputClasses =
  'h-12 w-full rounded-none border-0 border-b border-line bg-transparent px-0 text-sm text-fg placeholder:text-fg-muted/70 focus:border-ink focus:outline-none focus:ring-0 aria-invalid:border-bordo';

export function Field({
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
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={name} className='text-xs text-fg-muted'>
        {label}
      </label>
      {children}
      {hint && !error?.length ? (
        <p className='text-xs text-fg-muted'>{hint}</p>
      ) : null}
      {error?.length ? (
        <p id={`${name}-error`} className='text-xs text-bordo'>
          {error[0]}
        </p>
      ) : null}
    </div>
  );
}

export function TextInput({
  error,
  className,
  ...props
}: ComponentProps<'input'> & { error?: string[] }) {
  return (
    <input
      id={props.name}
      aria-invalid={error?.length ? true : undefined}
      aria-describedby={error?.length ? `${props.name}-error` : undefined}
      className={cn(inputClasses, className)}
      {...props}
    />
  );
}

export function TextArea({
  error,
  className,
  ...props
}: ComponentProps<'textarea'> & { error?: string[] }) {
  return (
    <textarea
      id={props.name}
      aria-invalid={error?.length ? true : undefined}
      aria-describedby={error?.length ? `${props.name}-error` : undefined}
      className={cn(inputClasses, 'h-auto min-h-28 resize-y py-3', className)}
      {...props}
    />
  );
}

export function SelectInput({
  error,
  className,
  children,
  ...props
}: ComponentProps<'select'> & { error?: string[] }) {
  return (
    <select
      id={props.name}
      aria-invalid={error?.length ? true : undefined}
      className={cn(inputClasses, 'cursor-pointer', className)}
      {...props}>
      {children}
    </select>
  );
}

/** Hidden field bots fill in and people never see; actions reject submissions that include it. */
export function Honeypot() {
  return (
    <div
      aria-hidden
      className='absolute left-[-9999px] h-0 w-0 overflow-hidden'>
      <label>
        Não preencha este campo
        <input type='text' name='website' tabIndex={-1} autoComplete='off' />
      </label>
    </div>
  );
}

export function FormMessage({
  status,
  message,
}: {
  status: string;
  message?: string;
}) {
  if (!message || status === 'idle') return null;
  return (
    <p
      role={status === 'error' ? 'alert' : 'status'}
      className={cn(
        'text-sm',
        status === 'error' ? 'text-bordo' : 'text-espresso'
      )}>
      {message}
    </p>
  );
}
