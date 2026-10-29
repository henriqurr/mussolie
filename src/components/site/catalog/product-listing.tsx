import type { Route } from 'next';
import Link from 'next/link';
import { ViewTransition } from 'react';

import { ButtonLink } from '@/components/ui/button';
import { messages } from '@/i18n';
import {
  metalOptions,
  parseMetal,
  parseShape,
  parseSort,
  parseStyle,
  shapeOptions,
  sortOptions,
  styleOptions,
} from '@/lib/catalog';
import { getFacets, listProducts } from '@/server/queries/catalog';

import { ProductCard } from '../product-card';
import { FilterBar, type FilterGroup } from './filter-bar';

type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) || undefined;

export function readFilterParams(searchParams: SearchParams) {
  return {
    estilo: parseStyle(first(searchParams.estilo)),
    formato: parseShape(first(searchParams.formato)),
    metal: parseMetal(first(searchParams.metal)),
    colecao: first(searchParams.colecao),
    ordem: parseSort(first(searchParams.ordem)),
  };
}

/** Filter bar + product grid shared by category and collection pages. */
export async function ProductListing({
  basePath,
  scope,
  searchParams,
  showCollectionFilter = true,
}: {
  basePath: Route;
  scope: { categoryId?: number; collectionId?: number };
  searchParams: SearchParams;
  showCollectionFilter?: boolean;
}) {
  const current = readFilterParams(searchParams);
  const facets = await getFacets(scope);
  const collection = current.colecao
    ? facets.collections.find((c) => c.slug === current.colecao)
    : undefined;

  const products = await listProducts({
    ...scope,
    collectionId: scope.collectionId ?? collection?.id,
    style: current.estilo,
    shape: current.formato,
    metal: current.metal,
    sort: current.ordem,
  });

  const groups: FilterGroup[] = [
    {
      param: 'estilo',
      label: messages.catalog.style,
      options: styleOptions().filter((s) => facets.styles.includes(s.value)),
    },
    ...(showCollectionFilter
      ? [
          {
            param: 'colecao',
            label: messages.catalog.collection,
            options: facets.collections.map((c) => ({
              value: c.slug,
              label: c.name,
            })),
          },
        ]
      : []),
    {
      param: 'formato',
      label: messages.catalog.shape,
      kind: 'shape' as const,
      options: shapeOptions().filter((s) => facets.shapes.includes(s.value)),
    },
    {
      param: 'metal',
      label: messages.catalog.metal,
      kind: 'metal' as const,
      options: metalOptions().filter((m) => facets.metals.includes(m.value)),
    },
  ];

  const filterKey = [
    current.estilo ?? '',
    current.formato ?? '',
    current.metal ?? '',
    current.colecao ?? '',
    current.ordem ?? '',
  ].join('|');

  return (
    <>
      <FilterBar
        basePath={basePath}
        groups={groups}
        sortOptions={sortOptions()}
        current={current}
        total={products.length}
      />
      <ViewTransition
        key={filterKey}
        name='listing-grid'
        share='vt-crossfade'
        enter='vt-crossfade'
        default='none'>
        {products.length ? (
          <ul className='grid grid-cols-2 gap-3 py-8 sm:gap-5 lg:grid-cols-3'>
            {products.map((product) => (
              <li key={product.id}>
                <ProductCard
                  product={product}
                  sizes='(min-width: 1024px) 33vw, 50vw'
                />
              </li>
            ))}
          </ul>
        ) : (
          <div className='flex flex-col items-center gap-4 py-24 text-center'>
            <p className='text-sm text-fg-muted'>{messages.catalog.empty}</p>
            <ButtonLink href={basePath} variant='outline' size='sm'>
              {messages.catalog.clearFilters}
            </ButtonLink>
          </div>
        )}
      </ViewTransition>
    </>
  );
}

export function ListingSkeleton() {
  return (
    <div aria-busy='true' aria-label={messages.catalog.loading}>
      <div className='h-14 border-y border-line' />
      <ul className='grid grid-cols-2 gap-3 py-8 sm:gap-5 lg:grid-cols-3'>
        {Array.from({ length: 6 }, (_, i) => (
          <li key={i} className='border border-line'>
            <div className='aspect-square animate-pulse bg-areia' />
            <div className='space-y-2 p-4'>
              <div className='h-3 w-2/3 bg-areia' />
              <div className='h-3 w-1/3 bg-areia' />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Breadcrumbs({
  items,
}: {
  items: { href?: Route; label: string }[];
}) {
  return (
    <nav
      aria-label={messages.catalog.breadcrumbs}
      className='py-5 text-xs text-fg-muted'>
      <ol className='flex flex-wrap items-center gap-2'>
        {items.map((item, index) => (
          <li key={item.label} className='flex items-center gap-2'>
            {index > 0 ? <span aria-hidden>/</span> : null}
            {item.href ? (
              <Link href={item.href} className='hover:text-fg'>
                {item.label}
              </Link>
            ) : (
              <span aria-current='page' className='text-fg'>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
