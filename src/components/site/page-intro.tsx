import type { ReactNode } from 'react';

import { SparkleDivider } from '@/components/brand/sparkle';

export function PageIntro({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className='flex flex-col items-center gap-4 pt-14 pb-10 text-center'>
      <h1 className='heading-display text-2xl sm:text-3xl'>{title}</h1>
      <SparkleDivider />
      {children ? (
        <div className='max-w-xl text-sm text-fg-muted'>{children}</div>
      ) : null}
    </header>
  );
}
