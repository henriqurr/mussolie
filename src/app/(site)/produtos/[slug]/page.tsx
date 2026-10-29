import { ChevronLeft, MapPin } from 'lucide-react';
import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense, ViewTransition } from 'react';

import { Breadcrumbs } from '@/components/site/catalog/product-listing';
import { FavoriteButton } from '@/components/site/favorites';
import { ProductCard } from '@/components/site/product-card';
import { ProductConfigurator } from '@/components/site/product/product-configurator';
import { ProductGallery } from '@/components/site/product/product-gallery';
import { RelatedTabs } from '@/components/site/product/related-tabs';
import { AccordionItem } from '@/components/ui/accordion';
import { ButtonLink } from '@/components/ui/button';
import { Carousel } from '@/components/ui/carousel';
import { Container, SectionTitle } from '@/components/ui/container';
import { format, messages } from '@/i18n';
import { PriceMode } from '@/lib/catalog';
import {
  getProductBySlug,
  getRelatedProducts,
  listProductSlugs,
} from '@/server/queries/catalog';
import { getSettings } from '@/server/queries/content';

export async function generateStaticParams() {
  const slugs = await listProductSlugs();
  return slugs.length
    ? slugs.map(({ slug }) => ({ slug }))
    : [{ slug: 'produto' }];
}

export async function generateMetadata({
  params,
}: PageProps<'/produtos/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  return {
    title: product.seoTitle || `${product.name} ${product.sku}`,
    description: product.seoDescription || product.subtitle || undefined,
    alternates: { canonical: `/produtos/${product.slug}` },
    openGraph: product.images[0]
      ? { images: [product.images[0].url] }
      : undefined,
  };
}

export default function ProductPage({ params }: PageProps<'/produtos/[slug]'>) {
  return (
    <Suspense
      fallback={
        <ViewTransition exit='skeleton-fade' default='none'>
          <ProductSkeleton />
        </ViewTransition>
      }>
      <ViewTransition enter='page-rise' default='none'>
        <ProductContent params={params} />
      </ViewTransition>
    </Suspense>
  );
}

async function ProductContent({
  params,
}: Pick<PageProps<'/produtos/[slug]'>, 'params'>) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [related, general] = await Promise.all([
    getRelatedProducts(product.id),
    getSettings('general'),
  ]);
  const isSetting = product.category.slug === 'aneis-de-noivado';
  const prices = product.variants.map((v) => v.priceCents);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    'name': product.name,
    'sku': product.sku,
    'description': product.subtitle,
    'image': product.images.map((i) => i.url),
    'brand': { '@type': 'Brand', 'name': messages.meta.siteName },
    ...(product.priceMode === PriceMode.Display && prices.length
      ? {
          offers: {
            '@type': 'AggregateOffer',
            'priceCurrency': 'BRL',
            'lowPrice': Math.min(...prices) / 100,
            'highPrice': Math.max(...prices) / 100,
          },
        }
      : {}),
  };

  const tabs = [
    {
      key: 'matching',
      label: isSetting
        ? messages.product.matchingBands
        : messages.product.pairsWith,
      items: related.matching,
    },
    {
      key: 'look',
      label: messages.product.completeLook,
      items: related.complete_look,
    },
  ]
    .filter((t) => t.items.length)
    .map((t) => ({
      key: t.key,
      label: t.label,
      content: (
        <ul className='grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4'>
          {t.items.slice(0, 4).map((p) => (
            <li key={p.id}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      ),
    }));

  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <Container>
        <div className='flex items-center gap-4'>
          <Link
            href={`/${product.category.slug}`}
            className='inline-flex items-center gap-1 text-xs text-fg-muted hover:text-fg'>
            <ChevronLeft className='size-3.5' strokeWidth={1.25} />
            {messages.product.back}
          </Link>
          <Breadcrumbs
            items={[
              { href: '/', label: messages.meta.home },
              {
                href: `/${product.category.slug}` as Route,
                label: product.category.name,
              },
              { label: product.sku },
            ]}
          />
        </div>

        <div className='grid gap-10 pb-20 lg:grid-cols-[1.35fr_1fr] lg:gap-16'>
          <ProductGallery
            slug={product.slug}
            images={product.images}
            name={product.name}
          />

          <div className='lg:sticky lg:top-40 lg:self-start'>
            <div className='flex items-start justify-between gap-4'>
              <div>
                <h1 className='heading-display text-xl'>{product.name}</h1>
                <p className='mt-1 text-xs tracking-wide text-fg-muted'>
                  {product.sku}
                </p>
              </div>
              <FavoriteButton
                slug={product.slug}
                name={product.name}
                className='border border-line'
              />
            </div>
            {product.subtitle ? (
              <p className='mt-3 text-sm text-bordo'>{product.subtitle}</p>
            ) : null}
            {product.collection ? (
              <Link
                href={`/colecoes/${product.collection.slug}`}
                className='mt-1 inline-block text-xs text-fg-muted underline-offset-4 hover:underline'>
                {format(messages.product.collection, {
                  name: product.collection.name,
                })}
              </Link>
            ) : null}

            <div className='mt-8'>
              <ProductConfigurator
                slug={product.slug}
                name={product.name}
                variants={product.variants}
                shapes={product.shapes}
                priceMode={product.priceMode}
                sellOnline={product.sellOnline}
                isSetting={isSetting}
                whatsapp={general.whatsapp}
              />
            </div>

            <div className='mt-8 flex flex-col items-center gap-3 bg-areia px-6 py-6 text-center'>
              <p className='heading-display text-sm'>
                {messages.product.findStore}
              </p>
              <p className='text-xs text-fg-muted'>
                {messages.product.findStoreText}
              </p>
              <ButtonLink href='/lojas' variant='outline' size='sm'>
                <MapPin className='size-3.5' strokeWidth={1.25} />
                {messages.product.viewStores}
              </ButtonLink>
            </div>

            <div className='mt-6'>
              {product.description ? (
                <AccordionItem title={messages.product.description} defaultOpen>
                  <div
                    className='prose-mussoi text-sm'
                    dangerouslySetInnerHTML={{ __html: product.description }}
                  />
                </AccordionItem>
              ) : null}
              <AccordionItem title={messages.product.experience}>
                <ol className='space-y-4'>
                  <li>
                    <strong className='font-medium text-fg'>
                      {messages.product.step1Title}
                    </strong>{' '}
                    {messages.product.step1Text}
                  </li>
                  <li>
                    <strong className='font-medium text-fg'>
                      {messages.product.step2Title}
                    </strong>{' '}
                    {messages.product.step2Text}
                  </li>
                  <li>
                    <strong className='font-medium text-fg'>
                      {messages.product.step3Title}
                    </strong>{' '}
                    {messages.product.step3Text}
                  </li>
                </ol>
              </AccordionItem>
              <AccordionItem title={messages.product.care}>
                {messages.product.careText}{' '}
                <Link
                  href='/p/cuidados'
                  className='text-fg underline underline-offset-4'>
                  {messages.product.careLink}
                </Link>
              </AccordionItem>
            </div>
          </div>
        </div>
      </Container>

      {tabs.length ? (
        <section className='border-t border-line py-16'>
          <Container>
            <RelatedTabs tabs={tabs} />
          </Container>
        </section>
      ) : null}

      {related.related.length ? (
        <section className='border-t border-line py-16'>
          <Container>
            <Carousel
              title={
                <SectionTitle>{messages.product.relatedStyles}</SectionTitle>
              }>
              {related.related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </Carousel>
          </Container>
        </section>
      ) : null}
    </>
  );
}

function ProductSkeleton() {
  return (
    <Container
      className='grid gap-10 py-14 lg:grid-cols-[1.35fr_1fr]'
      aria-busy='true'>
      <div className='grid grid-cols-2 gap-2'>
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className='aspect-square animate-pulse bg-areia' />
        ))}
      </div>
      <div className='space-y-4'>
        <div className='h-6 w-2/3 bg-areia' />
        <div className='h-4 w-1/3 bg-areia' />
        <div className='h-12 w-full bg-areia' />
      </div>
    </Container>
  );
}
