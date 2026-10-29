'use client';

import { Jost, Marcellus } from 'next/font/google';

import { StatusPage } from '@/components/status-page';

import './globals.css';

const marcellus = Marcellus({
  variable: '--font-marcellus',
  subsets: ['latin', 'latin-ext'],
  weight: '400',
  display: 'swap',
});

const jost = Jost({
  variable: '--font-jost',
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
});

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html
      lang='pt-BR'
      className={`${marcellus.variable} ${jost.variable} h-full`}>
      <body className='flex min-h-full flex-col'>
        <StatusPage
          title='Falha crítica na aplicação'
          description='Ocorreu um erro inesperado. Tente recarregar ou volte para a página inicial.'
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
      </body>
    </html>
  );
}
