'use client';

import { ChevronDown, X } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { useEffect } from 'react';

import { Logo } from '@/components/brand/logo';
import { messages } from '@/i18n';
import { cn } from '@/lib/utils';

import type { HeaderMenu } from './header-client';

export function MobileMenu({
  open,
  onClose,
  menu,
}: {
  open: boolean;
  onClose: () => void;
  menu: HeaderMenu;
}) {
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const groups = [
    {
      label: messages.nav.bridal,
      links: menu.bridal.map((c) => ({
        href: `/${c.slug}` as Route,
        label: c.name,
      })),
    },
    {
      label: messages.nav.jewelry,
      links: menu.jewelry.map((c) => ({
        href: `/${c.slug}` as Route,
        label: c.name,
      })),
    },
    {
      label: messages.nav.collections,
      links: menu.collections.map((c) => ({
        href: `/colecoes/${c.slug}` as Route,
        label: c.name,
      })),
    },
  ];

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 lg:hidden',
        open ? 'visible' : 'invisible'
      )}
      aria-hidden={!open}>
      <div
        className={cn(
          'absolute inset-0 bg-ink/40 transition-opacity duration-300',
          open ? 'opacity-100' : 'opacity-0'
        )}
        onClick={onClose}
      />
      <div
        role='dialog'
        aria-modal='true'
        aria-label={messages.nav.menu}
        className={cn(
          'absolute inset-y-0 left-0 flex w-[min(88vw,380px)] flex-col bg-white transition-transform duration-400 ease-(--ease-luxe)',
          open ? 'translate-x-0' : '-translate-x-full'
        )}>
        <div className='flex items-center justify-between border-b border-line px-5 py-4'>
          <Logo className='w-28' />
          <button
            type='button'
            onClick={onClose}
            aria-label={messages.nav.closeMenu}
            className='-mr-2 p-2'>
            <X className='size-5' strokeWidth={1.25} />
          </button>
        </div>
        <nav
          aria-label={messages.nav.mobileMenu}
          className='flex-1 overflow-y-auto px-5'
          onClick={(event) => {
            if ((event.target as HTMLElement).closest('a')) onClose();
          }}>
          {groups.map((group, index) => (
            <details
              key={group.label}
              open={index === 0}
              className='group border-b border-line'>
              <summary className='nav-caps flex cursor-pointer list-none items-center justify-between py-5 [&::-webkit-details-marker]:hidden'>
                {group.label}
                <ChevronDown
                  className='size-4 transition-transform group-open:rotate-180'
                  strokeWidth={1.25}
                />
              </summary>
              <ul className='space-y-3 pb-5'>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className='text-sm text-fg-muted hover:text-bordo'>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
          <ul className='space-y-4 py-6 text-sm'>
            <li>
              <Link href='/agendamento'>{messages.nav.bookVisit}</Link>
            </li>
            <li>
              <Link href='/concierge'>{messages.nav.talkToAdvisor}</Link>
            </li>
            <li>
              <Link href='/lojas'>{messages.nav.stores}</Link>
            </li>
            <li>
              <Link href='/favoritos'>{messages.nav.favorites}</Link>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
}
