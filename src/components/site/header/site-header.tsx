import { ShoppingBag } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

import { messages } from '@/i18n';
import { getCartCount } from '@/server/cart';
import { getMenu } from '@/server/queries/catalog';
import { getSettings } from '@/server/queries/content';

import { HeaderClient } from './header-client';

export async function SiteHeader() {
  const [menu, announcement] = await Promise.all([
    getMenu(),
    getSettings('announcement'),
  ]);

  return (
    <HeaderClient
      menu={{
        bridal: menu.bridal.map(({ id, slug, name, image }) => ({
          id,
          slug,
          name,
          image,
        })),
        jewelry: menu.jewelry.map(({ id, slug, name, image }) => ({
          id,
          slug,
          name,
          image,
        })),
        collections: menu.collections.map(({ id, slug, name, image }) => ({
          id,
          slug,
          name,
          image,
        })),
      }}
      announcement={
        announcement.enabled && announcement.text ? (
          <div className='bg-espresso px-4 py-2 text-center text-xs tracking-wide text-white/90'>
            {announcement.href ? (
              <Link
                href={announcement.href as Route}
                className='hover:text-white'>
                {announcement.text}
              </Link>
            ) : (
              announcement.text
            )}
          </div>
        ) : null
      }
      cartSlot={
        <Link
          href='/sacola'
          aria-label={messages.nav.cart}
          className='relative p-2 hover:text-bordo'>
          <ShoppingBag className='size-[18px]' strokeWidth={1.25} />
          <Suspense fallback={null}>
            <CartBadge />
          </Suspense>
        </Link>
      }
    />
  );
}

async function CartBadge() {
  const count = await getCartCount();
  if (!count) return null;
  return (
    <span className='absolute top-0.5 right-0 flex size-4 items-center justify-center rounded-full bg-bordo text-[10px] text-white'>
      <span className='sr-only'>{messages.nav.cartCount}</span>
      {count}
    </span>
  );
}
