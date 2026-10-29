import { ChevronLeft, MapPin } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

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
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent params={params} />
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
    'brand': { '@type': 'Brand', 'name': 'Mussoi' },
    ...(product.priceMode === 'exibir' && prices.length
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
      label: isSetting ? 'Alianças combinando' : 'Combina com',
      items: related.matching,
    },
    { key: 'look', label: 'Complete o look', items: related.complete_look },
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
            Voltar
          </Link>
          <Breadcrumbs
            items={[
              { href: '/', label: 'Início' },
              {
                href: `/${product.category.slug}`,
                label: product.category.name,
              },
              { label: product.sku },
            ]}
          />
        </div>

        <div className='grid gap-10 pb-20 lg:grid-cols-[1.35fr_1fr] lg:gap-16'>
          <ProductGallery images={product.images} name={product.name} />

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
                Coleção {product.collection.name}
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
              <p className='heading-display text-sm'>Encontre uma loja</p>
              <p className='text-xs text-fg-muted'>
                Veja a peça pessoalmente com um especialista.
              </p>
              <ButtonLink href='/lojas' variant='outline' size='sm'>
                <MapPin className='size-3.5' strokeWidth={1.25} />
                Ver lojas
              </ButtonLink>
            </div>

            <div className='mt-6'>
              {product.description ? (
                <AccordionItem title='Descrição' defaultOpen>
                  <div
                    className='prose-mussoi text-sm'
                    dangerouslySetInnerHTML={{ __html: product.description }}
                  />
                </AccordionItem>
              ) : null}
              <AccordionItem title='Como funciona a experiência Mussoi'>
                <ol className='space-y-4'>
                  <li>
                    <strong className='font-medium text-fg'>
                      1. Escolha on-line.
                    </strong>{' '}
                    Explore estilos, metais e acabamentos. Alianças e joias
                    disponíveis podem ser compradas pelo site.
                  </li>
                  <li>
                    <strong className='font-medium text-fg'>
                      2. Personalize com um especialista.
                    </strong>{' '}
                    Na visita escolhemos juntos a pedra central, a medida e os
                    detalhes finais.
                  </li>
                  <li>
                    <strong className='font-medium text-fg'>
                      3. Feito à mão no ateliê.
                    </strong>{' '}
                    Sua peça é produzida pelos nossos ourives e entregue com
                    certificado de garantia.
                  </li>
                </ol>
              </AccordionItem>
              <AccordionItem title='Garantia e cuidados'>
                Garantia vitalícia contra defeitos de fabricação, limpeza
                gratuita no primeiro ano e estojo Mussoi.{' '}
                <Link
                  href='/p/cuidados'
                  className='text-fg underline underline-offset-4'>
                  Como cuidar da sua joia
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
            <Carousel title={<SectionTitle>Estilos relacionados</SectionTitle>}>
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
