import { Search } from 'lucide-react';
import type { Metadata } from 'next';
import Form from 'next/form';
import { Suspense } from 'react';

import { ListingSkeleton } from '@/components/site/catalog/product-listing';
import { ProductCard } from '@/components/site/product-card';
import { Container } from '@/components/ui/container';
import { listProducts } from '@/server/queries/catalog';

export const metadata: Metadata = {
  title: 'Buscar',
  robots: { index: false },
};

export default function SearchPage({ searchParams }: PageProps<'/busca'>) {
  return (
    <Container className='pb-20'>
      <h1 className='heading-display pt-14 pb-8 text-center text-2xl'>
        Buscar
      </h1>
      <Suspense fallback={<ListingSkeleton />}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}

async function SearchResults({
  searchParams,
}: Pick<PageProps<'/busca'>, 'searchParams'>) {
  const params = await searchParams;
  const q = (typeof params.q === 'string' ? params.q : '').trim().slice(0, 80);
  const products = q ? await listProducts({ q }) : [];

  return (
    <>
      <Form
        action='/busca'
        className='mx-auto mb-12 flex max-w-xl items-center border-b border-ink'>
        <label htmlFor='q' className='sr-only'>
          O que você procura?
        </label>
        <input
          id='q'
          name='q'
          type='search'
          defaultValue={q}
          autoFocus
          placeholder='Anel oval, aliança, MS-104…'
          className='h-14 flex-1 bg-transparent text-lg placeholder:text-fg-muted/60 focus:outline-none'
        />
        <button type='submit' aria-label='Buscar' className='p-3'>
          <Search className='size-5' strokeWidth={1.25} />
        </button>
      </Form>
      {q ? (
        products.length ? (
          <>
            <p className='mb-6 text-sm text-fg-muted'>
              {products.length}{' '}
              {products.length === 1 ? 'resultado' : 'resultados'} para “{q}”
            </p>
            <ul className='grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4'>
              {products.map((p) => (
                <li key={p.id}>
                  <ProductCard product={p} />
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className='text-center text-sm text-fg-muted'>
            Nada encontrado para “{q}”. Tente o nome da coleção, o tipo de peça
            ou o código.
          </p>
        )
      ) : null}
    </>
  );
}
