import Image from 'next/image';
import Link from 'next/link';
import { ViewTransition } from 'react';

import { Sparkle } from '@/components/brand/sparkle';
import { format, messages } from '@/i18n';
import { PriceMode } from '@/lib/catalog';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ProductCard as ProductCardData } from '@/server/queries/catalog';

import { FavoriteButton } from './favorites';

export function ProductCard({
  product,
  className,
  sizes = '(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 80vw',
}: {
  product: ProductCardData;
  className?: string;
  sizes?: string;
}) {
  const [primary, secondary] = product.images;
  return (
    <article
      className={cn(
        'group relative flex h-full flex-col border border-line bg-white',
        className
      )}>
      <Link href={`/produtos/${product.slug}`} className='flex flex-1 flex-col'>
        <div className='relative aspect-square overflow-hidden bg-areia'>
          {primary ? (
            <ViewTransition
              name={`product-${product.slug}`}
              share='morph'
              default='none'>
              <Image
                src={primary.url}
                alt={primary.alt ?? product.name}
                fill
                sizes={sizes}
                className={cn(
                  'object-cover transition-[opacity,transform] duration-700 ease-luxe group-hover:scale-[1.03]',
                  secondary && 'group-hover:opacity-0'
                )}
              />
            </ViewTransition>
          ) : (
            <div className='flex h-full items-center justify-center text-bordo/40'>
              <Sparkle className='size-8' />
            </div>
          )}
          {secondary && (
            <Image
              src={secondary.url}
              alt=''
              fill
              sizes={sizes}
              className='object-cover opacity-0 transition-opacity duration-700 ease-luxe group-hover:opacity-100'
            />
          )}
          {product.isNew && (
            <span className='absolute top-3 left-3 bg-white/90 px-2 py-1 text-[11px] tracking-wide'>
              {messages.catalog.newBadge}
            </span>
          )}
        </div>
        <div className='flex flex-1 flex-col gap-1 px-4 pt-4 pb-5'>
          <h3 className='nav-caps text-[0.8rem] leading-snug'>
            {product.name}
          </h3>
          <p className='text-xs text-fg-muted'>{product.sku}</p>
          <p className='mt-auto pt-2 text-sm'>
            {product.priceMode === PriceMode.OnRequest ||
            product.minPriceCents === null
              ? messages.catalog.priceOnRequest
              : format(messages.catalog.priceFrom, {
                  price: formatPrice(product.minPriceCents),
                })}
          </p>
        </div>
      </Link>
      <FavoriteButton
        slug={product.slug}
        name={product.name}
        className='absolute top-2 right-2 bg-white/80'
      />
    </article>
  );
}
