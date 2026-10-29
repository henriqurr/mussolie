import type { Route } from 'next';

import { SparkleDivider } from '@/components/brand/sparkle';
import { Button, ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';

type StatusAction =
  | {
      kind: 'link';
      label: string;
      href: Route;
      variant?: 'dark' | 'outline';
    }
  | {
      kind: 'button';
      label: string;
      onClick: () => void;
      variant?: 'dark' | 'outline';
    };

type StatusPageProps = {
  title: string;
  description: string;
  actions: StatusAction[];
  digest?: string;
  showSparkle?: boolean;
  className?: string;
};

export function StatusPage({
  title,
  description,
  actions,
  digest,
  showSparkle = true,
  className,
}: StatusPageProps) {
  return (
    <Container
      className={`flex min-h-[60vh] flex-col items-center justify-center gap-6 py-20 text-center ${className ?? ''}`}>
      <h1 className='heading-display text-2xl'>{title}</h1>
      {showSparkle ? <SparkleDivider /> : null}
      <p className='max-w-md text-sm text-fg-muted'>{description}</p>
      {digest ? (
        <p className='w-full max-w-md rounded-md border border-line bg-areia px-3 py-2 text-left text-xs text-fg-muted'>
          Referência: {digest}
        </p>
      ) : null}
      <div className='flex flex-wrap justify-center gap-3'>
        {actions.map((action) =>
          action.kind === 'button' ? (
            <Button
              key={action.label}
              type='button'
              variant={action.variant ?? 'dark'}
              onClick={action.onClick}>
              {action.label}
            </Button>
          ) : (
            <ButtonLink
              key={action.label}
              href={action.href}
              variant={action.variant ?? 'dark'}>
              {action.label}
            </ButtonLink>
          )
        )}
      </div>
    </Container>
  );
}
