'use client';

import { StatusPage } from '@/components/status-page';

export default function AdminPanelError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <StatusPage
      showSparkle={false}
      title='Erro no painel'
      description='Ocorreu uma falha inesperada. Tente novamente ou volte ao início do painel.'
      digest={error.digest}
      actions={[
        { kind: 'button', label: 'Tentar novamente', onClick: reset },
        {
          kind: 'link',
          label: 'Voltar ao painel',
          href: '/admin',
          variant: 'outline',
        },
      ]}
    />
  );
}
