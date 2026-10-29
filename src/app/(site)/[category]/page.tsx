import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { ListingBanner } from '@/components/site/catalog/listing-banner';
import {
  Breadcrumbs,
  ListingSkeleton,
  ProductListing,
} from '@/components/site/catalog/product-listing';
import { Container } from '@/components/ui/container';
import { getCategoryBySlug, getMenu } from '@/server/queries/catalog';

export async function generateStaticParams() {
  const menu = await getMenu();
  const slugs = [...menu.noivas, ...menu.joias].map((c) => ({
    category: c.slug,
  }));
  return slugs.length ? slugs : [{ category: 'aneis-de-noivado' }];
}

export async function generateMetadata({
  params,
}: PageProps<'/[category]'>): Promise<Metadata> {
  const { category: slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return {};
  return {
    title: category.seoTitle || category.name,
    description: category.seoDescription || category.description || undefined,
    alternates: { canonical: `/${category.slug}` },
    openGraph: category.bannerImage
      ? { images: [category.bannerImage] }
      : undefined,
  };
}

export default function CategoryPage({
  params,
  searchParams,
}: PageProps<'/[category]'>) {
  return (
    <Suspense
      fallback={
        <Container>
          <ListingSkeleton />
        </Container>
      }>
      <CategoryContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function CategoryContent({
  params,
  searchParams,
}: Pick<PageProps<'/[category]'>, 'params' | 'searchParams'>) {
  const { category: slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  return (
    <>
      <ListingBanner
        title={category.name}
        description={category.description}
        image={category.bannerImage}
      />
      <Container>
        <Breadcrumbs
          items={[{ href: '/', label: 'Início' }, { label: category.name }]}
        />
        <ProductListing
          basePath={`/${category.slug}`}
          scope={{ categoryId: category.id }}
          searchParams={await searchParams}
        />
      </Container>
    </>
  );
}
