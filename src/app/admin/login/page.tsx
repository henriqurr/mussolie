import type { Metadata } from 'next';
import { Suspense } from 'react';

import { Logo } from '@/components/brand/logo';

import { LoginForm } from './login-form';

export const metadata: Metadata = {
  title: 'Entrar no painel',
  robots: { index: false, follow: false },
};

export default function LoginPage({ searchParams }: PageProps<'/admin/login'>) {
  return (
    <main className='flex min-h-screen items-center justify-center bg-areia px-4'>
      <div className='w-full max-w-sm rounded-xl border border-line bg-white p-8 shadow-sm'>
        <Logo className='mx-auto mb-2 w-32' />
        <p className='mb-8 text-center text-xs text-fg-muted'>
          Painel de conteúdo
        </p>
        <Suspense fallback={<LoginForm />}>
          {searchParams.then((params) => (
            <LoginForm
              next={typeof params.next === 'string' ? params.next : undefined}
            />
          ))}
        </Suspense>
      </div>
    </main>
  );
}
