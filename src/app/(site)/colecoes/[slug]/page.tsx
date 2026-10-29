import type { Metadata, Route } from 'next';
import { notFound } from 'next/navigation';
import { Suspense, ViewTransition } from 'react';

import { ListingBanner } from '@/components/site/catalog/listing-banner';
import {
  Breadcrumbs,
  ListingSkeleton,
  ProductListing,
} from '@/components/site/catalog/product-listing';
import { Container } from '@/components/ui/container';
import { format, messages } from '@/i18n';
import { getCollectionBySlug, getMenu } from '@/server/queries/catalog';

export async function generateStaticParams() {
  const menu = await getMenu();
  const slugs = menu.collections.map((c) => ({ slug: c.slug }));
  return slugs.length ? slugs : [{ slug: 'constelacao' }];
}

export async function generateMetadata({
  params,
}: PageProps<'/colecoes/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) return {};
  return {
    title: format(messages.meta.collectionTitle, { name: collection.name }),
    description: collection.description ?? undefined,
    alternates: { canonical: `/colecoes/${collection.slug}` },
  };
}

export default function CollectionPage({
  params,
  searchParams,
}: PageProps<'/colecoes/[slug]'>) {
  return (
    <Suspense
      fallback={
        <Container>
          <ViewTransition exit='skeleton-fade' default='none'>
            <ListingSkeleton />
          </ViewTransition>
        </Container>
      }>
      <ViewTransition enter='page-rise' default='none'>
        <CollectionContent params={params} searchParams={searchParams} />
      </ViewTransition>
    </Suspense>
  );
}

async function CollectionContent({
  params,
  searchParams,
}: Pick<PageProps<'/colecoes/[slug]'>, 'params' | 'searchParams'>) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) notFound();

  return (
    <>
      <ListingBanner
        title={format(messages.meta.collectionTitle, {
          name: collection.name,
        })}
        description={collection.description}
        image={collection.image}
      />
      <Container>
        <Breadcrumbs
          items={[
            { href: '/', label: messages.meta.home },
            { href: '/colecoes', label: messages.meta.collections },
            { label: collection.name },
          ]}
        />
        <ProductListing
          basePath={`/colecoes/${collection.slug}` as Route}
          scope={{ collectionId: collection.id }}
          searchParams={await searchParams}
          showCollectionFilter={false}
        />
      </Container>
    </>
  );
}
