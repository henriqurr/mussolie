import { cn } from '@/lib/utils';

/** The four-point star from the Mussoi logo. */
export function Sparkle({
  className,
  title,
}: {
  className?: string;
  title?: string;
}) {
  return (
    <svg
      viewBox='0 0 24 24'
      className={cn('size-3 fill-current', className)}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}>
      {title ? <title>{title}</title> : null}
      <path d='M12 0C12.9 6.2 15.4 10.6 24 12C15.4 13.4 12.9 17.8 12 24C11.1 17.8 8.6 13.4 0 12C8.6 10.6 11.1 6.2 12 0Z' />
    </svg>
  );
}

export function SparkleDivider({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex items-center justify-center gap-4 text-bordo',
        className
      )}
      aria-hidden>
      <span className='h-px w-12 bg-current opacity-30' />
      <Sparkle className='size-2.5' />
      <span className='h-px w-12 bg-current opacity-30' />
    </div>
  );
}
