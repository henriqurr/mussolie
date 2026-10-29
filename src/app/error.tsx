'use client';

import { StatusPage } from '@/components/status-page';

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <StatusPage
      title='Erro ao carregar'
      description='Ocorreu uma falha inesperada. Tente novamente ou volte para a página inicial.'
      digest={error.digest}
      actions={[
        { kind: 'button', label: 'Tentar novamente', onClick: reset },
        {
          kind: 'link',
          label: 'Ir para o início',
          href: '/',
          variant: 'outline',
        },
      ]}
    />
  );
}
