'use client';

import { StatusPage } from '@/components/status-page';

export default function SiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <StatusPage
      title='Erro ao carregar a página'
      description='Ocorreu uma falha inesperada. Tente novamente ou volte para a vitrine.'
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
