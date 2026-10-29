import { Plus } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

/** Native <details> accordion: accessible and works without JavaScript. */
export function AccordionItem({
  title,
  children,
  defaultOpen,
  className,
}: {
  title: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}) {
  return (
    <details
      open={defaultOpen}
      className={cn('group border-b border-line', className)}>
      <summary className='flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-sm font-medium [&::-webkit-details-marker]:hidden'>
        {title}
        <Plus
          aria-hidden
          className='size-4 shrink-0 text-fg-muted transition-transform duration-300 group-open:rotate-45'
          strokeWidth={1.25}
        />
      </summary>
      <div className='pb-6 text-sm leading-relaxed text-fg-muted'>
        {children}
      </div>
    </details>
  );
}
