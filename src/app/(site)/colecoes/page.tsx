import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import { Container } from '@/components/ui/container';
import { messages } from '@/i18n';
import { getMenu } from '@/server/queries/catalog';

export const metadata: Metadata = {
  title: messages.meta.collections,
  description: messages.meta.collectionsDescription,
};

export default async function CollectionsPage() {
  const { collections } = await getMenu();

  return (
    <Container className='py-14'>
      <h1 className='heading-display mb-12 text-center text-2xl sm:text-3xl'>
        {messages.meta.collections}
      </h1>
      <ul className='grid gap-px bg-line sm:grid-cols-2'>
        {collections.map((collection, index) => (
          <li key={collection.id} className='bg-white'>
            <Link href={`/colecoes/${collection.slug}`} className='group block'>
              <div className='relative aspect-[4/3] overflow-hidden bg-areia'>
                {collection.image ? (
                  <Image
                    src={collection.image}
                    alt=''
                    fill
                    loading={index < 2 ? 'eager' : 'lazy'}
                    sizes='(min-width: 640px) 50vw, 100vw'
                    className='object-cover transition-transform duration-[1200ms] ease-(--ease-luxe) group-hover:scale-105'
                  />
                ) : null}
              </div>
              <div className='flex flex-col items-center gap-2 px-6 py-8 text-center'>
                <h2 className='heading-display text-lg group-hover:text-bordo'>
                  {collection.name}
                </h2>
                {collection.description ? (
                  <p className='max-w-md text-sm text-fg-muted'>
                    {collection.description}
                  </p>
                ) : null}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}
