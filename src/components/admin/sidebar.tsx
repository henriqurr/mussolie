'use client';

import {
  CalendarClock,
  FileText,
  FolderTree,
  Gem,
  Home,
  LayoutDashboard,
  Layers,
  Mail,
  Menu,
  Newspaper,
  Settings,
  ShoppingBag,
  Store,
  Users,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { useState } from 'react';

import { Logo } from '@/components/brand/logo';
import { cn } from '@/lib/utils';
import { signOut } from '@/server/actions/admin/auth';

const groups: {
  label: string;
  adminOnly?: boolean;
  items: { href: Route; label: string; icon: LucideIcon }[];
}[] = [
  {
    label: 'Conteúdo',
    items: [
      { href: '/admin', label: 'Painel', icon: LayoutDashboard },
      { href: '/admin/home', label: 'Página inicial', icon: Home },
      { href: '/admin/produtos', label: 'Produtos', icon: Gem },
      { href: '/admin/categorias', label: 'Categorias', icon: FolderTree },
      { href: '/admin/colecoes', label: 'Coleções', icon: Layers },
      { href: '/admin/paginas', label: 'Páginas', icon: FileText },
      { href: '/admin/lojas', label: 'Lojas', icon: Store },
    ],
  },
  {
    label: 'Atendimento',
    items: [
      {
        href: '/admin/agendamentos',
        label: 'Agendamentos',
        icon: CalendarClock,
      },
      { href: '/admin/mensagens', label: 'Mensagens', icon: Mail },
      { href: '/admin/pedidos', label: 'Pedidos', icon: ShoppingBag },
      { href: '/admin/newsletter', label: 'Newsletter', icon: Newspaper },
    ],
  },
  {
    label: 'Sistema',
    adminOnly: true,
    items: [
      { href: '/admin/usuarios', label: 'Usuários', icon: Users },
      { href: '/admin/configuracoes', label: 'Configurações', icon: Settings },
    ],
  },
];

export function AdminSidebar({
  user,
}: {
  user: { name: string; email: string; role: string };
}) {
  const [open, setOpen] = useState(false);

  const nav = (
    <nav
      className='flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-6'
      onClick={(e) => (e.target as HTMLElement).closest('a') && setOpen(false)}>
      {groups
        .filter((g) => !g.adminOnly || user.role === 'admin')
        .map((group) => (
          <div key={group.label}>
            <p className='mb-2 px-3 text-[11px] font-medium tracking-wide text-white/40 uppercase'>
              {group.label}
            </p>
            <ul className='space-y-0.5'>
              {group.items.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className='flex items-center gap-3 rounded-md px-3 py-2 text-sm text-white/75 transition-colors hover:bg-white/10 hover:text-white'>
                    <Icon className='size-4' strokeWidth={1.5} />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
    </nav>
  );

  return (
    <>
      <div className='sticky top-0 z-30 flex items-center justify-between border-b border-line bg-white px-4 py-3 lg:hidden'>
        <button
          type='button'
          onClick={() => setOpen(true)}
          aria-label='Abrir menu'
          className='p-1'>
          <Menu className='size-5' />
        </button>
        <Logo className='w-24' />
        <span className='w-7' />
      </div>
      {open ? (
        <div
          className='fixed inset-0 z-40 bg-ink/40 lg:hidden'
          onClick={() => setOpen(false)}
        />
      ) : null}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-espresso text-white transition-transform lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full'
        )}>
        <div className='flex items-center justify-between px-6 pt-6'>
          <Link href='/admin'>
            <Logo variant='white' className='w-28' />
          </Link>
          <button
            type='button'
            onClick={() => setOpen(false)}
            aria-label='Fechar menu'
            className='lg:hidden'>
            <X className='size-5' />
          </button>
        </div>
        {nav}
        <div className='border-t border-white/10 px-6 py-4 text-xs'>
          <p className='truncate text-white'>{user.name}</p>
          <p className='truncate text-white/50'>{user.email}</p>
          <div className='mt-3 flex items-center gap-4'>
            <Link
              href='/'
              target='_blank'
              className='text-white/70 hover:text-white'>
              Ver site
            </Link>
            <form action={signOut}>
              <button type='submit' className='text-white/70 hover:text-white'>
                Sair
              </button>
            </form>
          </div>
        </div>
      </aside>
    </>
  );
}
