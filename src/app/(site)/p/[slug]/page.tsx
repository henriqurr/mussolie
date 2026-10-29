import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { SparkleDivider } from '@/components/brand/sparkle';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { messages } from '@/i18n';
import { getPage, listPublishedPages } from '@/server/queries/content';

export async function generateStaticParams() {
  const pages = await listPublishedPages();
  return pages.length
    ? pages.map(({ slug }) => ({ slug }))
    : [{ slug: 'sobre' }];
}

export async function generateMetadata({
  params,
}: PageProps<'/p/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) return {};
  return {
    title: page.seoTitle || page.title,
    description: page.seoDescription || page.excerpt || undefined,
    alternates: { canonical: `/p/${page.slug}` },
    openGraph: page.coverImage ? { images: [page.coverImage] } : undefined,
  };
}

export default function ContentPage({ params }: PageProps<'/p/[slug]'>) {
  return (
    <Suspense fallback={<Container className='min-h-[60vh]' />}>
      <ContentPageBody params={params} />
    </Suspense>
  );
}

async function ContentPageBody({
  params,
}: Pick<PageProps<'/p/[slug]'>, 'params'>) {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) notFound();

  return (
    <article>
      {page.coverImage ? (
        <div className='relative h-[42vh] min-h-72 bg-areia'>
          <Image
            src={page.coverImage}
            alt=''
            fill
            loading='eager'
            sizes='100vw'
            className='object-cover'
          />
        </div>
      ) : null}
      <Container className='flex flex-col items-center py-16'>
        <header className='flex flex-col items-center gap-4 text-center'>
          <h1 className='heading-display text-2xl sm:text-3xl'>{page.title}</h1>
          <SparkleDivider />
          {page.excerpt ? (
            <p className='max-w-xl text-fg-muted'>{page.excerpt}</p>
          ) : null}
        </header>
        <div
          className='prose-mussoi mt-12 w-full'
          dangerouslySetInnerHTML={{ __html: page.content }}
        />
        <ButtonLink href='/agendamento' variant='outline' className='mt-14'>
          {messages.product.bookVisit}
        </ButtonLink>
      </Container>
    </article>
  );
}
