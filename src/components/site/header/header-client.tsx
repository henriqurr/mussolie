'use client';

import { Heart, MapPin, Menu, Search } from 'lucide-react';
import type { Route } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { Logo } from '@/components/brand/logo';
import { Sparkle } from '@/components/brand/sparkle';
import { messages } from '@/i18n';
import { shapeOptions, styleOptions } from '@/lib/catalog';
import { cn } from '@/lib/utils';

import { ShapeIcon } from '../shape-icon';
import { MobileMenu } from './mobile-menu';

const SCROLL_COMPACT_ENTER = 48;
const SCROLL_COMPACT_EXIT = 8;
const SCROLL_DELTA = 8;
const PANEL_CLOSE_DELAY = 200;

export function buildNav(menu: HeaderMenu): NavItem[] {
  const items: NavItem[] = menu.bridal.map((c) => ({
    key: c.slug,
    label: c.name,
    href: `/${c.slug}` as Route,
    panel: c.slug === 'aneis-de-noivado' ? 'engagement' : undefined,
  }));
  if (menu.jewelry.length)
    items.push({
      key: 'jewelry',
      label: messages.nav.jewelry,
      href: `/${menu.jewelry[0].slug}` as Route,
      panel: 'jewelry',
    });
  if (menu.collections.length)
    items.push({
      key: 'collections',
      label: messages.nav.collections,
      href: '/colecoes',
      panel: 'collections',
    });
  return items;
}

export function HeaderClient({
  menu,
  cartSlot,
  announcement,
}: {
  menu: HeaderMenu;
  cartSlot: ReactNode;
  announcement?: ReactNode;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const nav = buildNav(menu);
  const active = nav.find((item) => item.key === open);
  const panel = active?.panel;
  const [shownPanel, setShownPanel] = useState(panel);
  if (panel && shownPanel !== panel) setShownPanel(panel);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled((prev) => {
        if (!prev && y > SCROLL_COMPACT_ENTER) return true;
        if (prev && y < SCROLL_COMPACT_EXIT) return false;
        return prev;
      });

      const delta = y - lastY;
      if (Math.abs(delta) < SCROLL_DELTA) return;

      if (y < SCROLL_COMPACT_EXIT) {
        setHidden(false);
      } else if (mobileOpen) {
        setHidden(false);
      } else if (open && delta > 0) {
        setOpen(null);
        if (y > SCROLL_COMPACT_ENTER) setHidden(true);
      } else if (delta > 0 && y > SCROLL_COMPACT_ENTER) {
        setHidden(true);
      } else if (delta < 0) {
        setHidden(false);
      }
      lastY = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [mobileOpen, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) =>
      event.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const show = (key: string | null) => {
    clearTimeout(closeTimer.current);
    setOpen(key);
  };
  const scheduleClose = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(null), PANEL_CLOSE_DELAY);
  };

  const concealed = hidden && !open && !mobileOpen;

  return (
    <>
      <div
        aria-hidden={!panel}
        onClick={() => setOpen(null)}
        className={cn(
          'fixed inset-0 z-30 hidden bg-ink/45 transition-opacity duration-500 ease-luxe lg:block',
          panel ? 'opacity-100' : 'pointer-events-none opacity-0'
        )}
      />
      <header
        className={cn(
          'sticky top-0 z-40 transition-transform duration-500 ease-luxe',
          concealed && 'pointer-events-none -translate-y-full'
        )}
        onMouseLeave={scheduleClose}
        onClick={(event) => {
          // Any link click inside the header navigates, so close the open panel.
          if ((event.target as HTMLElement).closest('a')) setOpen(null);
        }}>
        {announcement}
        <div
          className={cn(
            'relative z-10 border-b border-line transition-[background-color,box-shadow] duration-500',
            scrolled
              ? 'bg-white shadow-[0_1px_0_0_var(--color-line)]'
              : 'bg-white/95 backdrop-blur-md'
          )}>
          <div className='h-0.5 bg-bordo' aria-hidden />
          <div className='mx-auto grid max-w-360 grid-cols-[1fr_auto_1fr] items-center px-4 sm:px-6 lg:px-8'>
            <div className='flex items-center gap-5 text-xs'>
              <button
                type='button'
                className='-ml-2 p-2 lg:hidden'
                aria-label={messages.nav.openMenu}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen(true)}>
                <Menu className='size-5' strokeWidth={1.25} />
              </button>
              <Link
                href='/lojas'
                className='hidden items-center gap-1.5 hover:text-bordo lg:inline-flex'>
                <MapPin className='size-3.5' strokeWidth={1.25} />
                {messages.nav.stores}
              </Link>
              <Link
                href='/agendamento'
                className='hidden hover:text-bordo lg:inline'>
                {messages.nav.bookVisit}
              </Link>
            </div>

            <Link
              href='/'
              aria-label={messages.nav.home}
              className='flex items-center justify-center py-4 lg:py-5'>
              <Logo
                eager
                className={cn(
                  'w-32 origin-center transition-transform duration-500 md:w-40',
                  scrolled && 'scale-[0.875] md:scale-80'
                )}
              />
            </Link>

            <div className='flex items-center justify-end gap-1 sm:gap-2'>
              <Link
                href='/busca'
                aria-label={messages.nav.search}
                className='p-2 hover:text-bordo'>
                <Search className='size-4.5' strokeWidth={1.25} />
              </Link>
              <Link
                href='/favoritos'
                aria-label={messages.nav.favorites}
                className='hidden p-2 hover:text-bordo sm:block'>
                <Heart className='size-4.5' strokeWidth={1.25} />
              </Link>
              {cartSlot}
            </div>
          </div>

          <nav
            aria-label={messages.nav.primary}
            className='hidden justify-center pb-3 lg:flex'>
            <ul className='flex items-center gap-1'>
              {nav.map((item) => (
                <li
                  key={item.key}
                  onMouseEnter={() => show(item.panel ? item.key : null)}>
                  <Link
                    href={item.href}
                    onFocus={() => show(item.panel ? item.key : null)}
                    aria-expanded={item.panel ? open === item.key : undefined}
                    className={cn(
                      'nav-caps relative block px-4 py-2 transition-colors hover:text-bordo',
                      item.panel &&
                        'after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-center after:scale-x-0 after:bg-bordo after:transition-transform after:duration-500 after:ease-luxe',
                      item.panel &&
                        open === item.key &&
                        'text-bordo after:scale-x-100'
                    )}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div
            onMouseEnter={() => clearTimeout(closeTimer.current)}
            aria-hidden={!panel}
            className={cn(
              'absolute inset-x-0 top-full z-10 hidden transition-[grid-template-rows,opacity] duration-500 ease-luxe lg:grid',
              panel
                ? 'pointer-events-auto grid-rows-[1fr] opacity-100'
                : 'pointer-events-none grid-rows-[0fr] opacity-0'
            )}>
            <div className='min-h-0 overflow-hidden border-b border-line bg-white'>
              <div className='relative'>
                <div
                  inert={shownPanel !== 'engagement'}
                  aria-hidden={shownPanel !== 'engagement'}
                  className={cn(
                    'transition-opacity duration-200 ease-luxe',
                    shownPanel === 'engagement'
                      ? 'relative opacity-100'
                      : 'pointer-events-none absolute inset-x-0 top-0 w-full opacity-0'
                  )}>
                  <EngagementPanel menu={menu} />
                </div>
                <div
                  inert={shownPanel !== 'jewelry'}
                  aria-hidden={shownPanel !== 'jewelry'}
                  className={cn(
                    'transition-opacity duration-200 ease-luxe',
                    shownPanel === 'jewelry'
                      ? 'relative opacity-100'
                      : 'pointer-events-none absolute inset-x-0 top-0 w-full opacity-0'
                  )}>
                  <ImageGridPanel
                    items={menu.jewelry.map((c) => ({
                      ...c,
                      href: `/${c.slug}` as Route,
                    }))}
                  />
                </div>
                <div
                  inert={shownPanel !== 'collections'}
                  aria-hidden={shownPanel !== 'collections'}
                  className={cn(
                    'transition-opacity duration-200 ease-luxe',
                    shownPanel === 'collections'
                      ? 'relative opacity-100'
                      : 'pointer-events-none absolute inset-x-0 top-0 w-full opacity-0'
                  )}>
                  <ImageGridPanel
                    items={menu.collections.map((c) => ({
                      ...c,
                      href: `/colecoes/${c.slug}` as Route,
                    }))}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
      <MobileMenu
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        menu={menu}
      />
    </>
  );
}

function EngagementPanel({ menu }: { menu: HeaderMenu }) {
  const category = menu.bridal.find((c) => c.slug === 'aneis-de-noivado');
  return (
    <div className='mx-auto grid max-w-6xl grid-cols-[1.1fr_1fr_1fr] gap-12 px-8 py-10'>
      <Link href='/aneis-de-noivado' className='group block'>
        <div className='relative aspect-4/3 overflow-hidden bg-areia'>
          {category?.image ? (
            <Image
              src={category.image}
              alt=''
              fill
              sizes='400px'
              className='object-cover transition-transform duration-700 group-hover:scale-105'
            />
          ) : null}
        </div>
        <p className='mt-3 text-center text-sm'>
          {messages.nav.viewAllEngagement}
        </p>
      </Link>
      <div>
        <p className='heading-display mb-5 text-sm'>{messages.nav.styles}</p>
        <ul className='grid grid-cols-2 gap-x-6 gap-y-3 text-sm'>
          {styleOptions().map((style) => (
            <li key={style.value}>
              <Link
                href={`/aneis-de-noivado?estilo=${style.value}`}
                className='hover:text-bordo'>
                {style.label}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href='/agendamento?motivo=personalizar'
          className='mt-8 inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm hover:border-ink'>
          <Sparkle className='size-2.5 text-bordo' />
          {messages.nav.customizeRing}
        </Link>
      </div>
      <div>
        <p className='heading-display mb-5 text-sm'>
          {messages.nav.stoneShapes}
        </p>
        <ul className='grid grid-cols-3 gap-4'>
          {shapeOptions().map((shape) => (
            <li key={shape.value}>
              <Link
                href={`/aneis-de-noivado?formato=${shape.value}`}
                className='flex flex-col items-center gap-2 text-xs hover:text-bordo'>
                <span className='flex size-14 items-center justify-center bg-areia'>
                  <ShapeIcon shape={shape.value} />
                </span>
                {shape.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ImageGridPanel({
  items,
}: {
  items: { slug: string; name: string; image: string | null; href: Route }[];
}) {
  return (
    <ul className='mx-auto grid max-w-6xl grid-cols-4 gap-6 px-8 py-10'>
      {items.slice(0, 4).map((item) => (
        <li key={item.slug}>
          <Link href={item.href} className='group block'>
            <div className='relative aspect-square overflow-hidden bg-areia'>
              {item.image && (
                <Image
                  src={item.image}
                  alt=''
                  fill
                  sizes='280px'
                  className='object-cover transition-transform duration-700 group-hover:scale-105'
                />
              )}
            </div>
            <p className='nav-caps mt-3 text-center'>{item.name}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

type MenuCategory = {
  id: number;
  slug: string;
  name: string;
  image: string | null;
};
type MenuCollection = {
  id: number;
  slug: string;
  name: string;
  image: string | null;
};

export type HeaderMenu = {
  bridal: MenuCategory[];
  jewelry: MenuCategory[];
  collections: MenuCollection[];
};

type NavItem = {
  key: string;
  label: string;
  href: Route;
  panel?: 'engagement' | 'jewelry' | 'collections';
};
