import type { Metadata } from 'next';
import { Suspense } from 'react';

import { AdminSidebar } from '@/components/admin/sidebar';
import { requireAdminPage } from '@/server/auth-guard';

export const metadata: Metadata = {
  title: { default: 'Painel', template: '%s | Painel Mussoi' },
  robots: { index: false, follow: false },
};

// The panel is per-user and fully dynamic; navigations into it may block.
export const instant = false;

export default function AdminLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <div className='min-h-screen bg-[#f7f5f3]'>
      <Suspense fallback={<AdminSidebarFallback />}>
        <AdminSidebarShell />
      </Suspense>
      <main className='px-4 py-8 sm:px-8 lg:ml-64 lg:px-10'>
        <div className='mx-auto max-w-6xl'>{children}</div>
      </main>
    </div>
  );
}

function AdminSidebarFallback() {
  return (
    <aside className='fixed inset-y-0 left-0 z-50 hidden w-64 bg-espresso lg:block' />
  );
}

async function AdminSidebarShell() {
  const session = await requireAdminPage();
  return (
    <AdminSidebar
      user={{
        name: session.user.name,
        email: session.user.email,
        role: session.user.role ?? 'editor',
      }}
    />
  );
}
