'use client';

import { useEffect, useState } from 'react';

import { ButtonLink } from '@/components/ui/button';
import { getFavoriteProducts } from '@/server/actions/catalog';
import type { ProductCard as ProductCardData } from '@/server/queries/catalog';

import { useFavorites } from './favorites';
import { ProductCard } from './product-card';

export function FavoritesList() {
  const slugs = useFavorites();
  const [products, setProducts] = useState<ProductCardData[] | null>(null);
  const key = slugs.join(',');

  useEffect(() => {
    let cancelled = false;
    getFavoriteProducts(key ? key.split(',') : []).then((result) => {
      if (!cancelled) setProducts(result);
    });
    return () => {
      cancelled = true;
    };
  }, [key]);

  if (products === null) {
    return (
      <div className='grid grid-cols-2 gap-5 lg:grid-cols-4'>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className='aspect-[3/4] animate-pulse bg-areia' />
        ))}
      </div>
    );
  }

  const visible = products.filter((p) => slugs.includes(p.slug));
  if (!visible.length) {
    return (
      <div className='flex flex-col items-center gap-5 py-16 text-center'>
        <p className='text-sm text-fg-muted'>
          Toque no coração de uma peça para guardá-la aqui. Seus favoritos ficam
          salvos neste navegador.
        </p>
        <ButtonLink href='/aneis-de-noivado' variant='outline'>
          Ver anéis de noivado
        </ButtonLink>
      </div>
    );
  }

  return (
    <ul className='grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4'>
      {visible.map((p) => (
        <li key={p.id}>
          <ProductCard product={p} />
        </li>
      ))}
    </ul>
  );
}
