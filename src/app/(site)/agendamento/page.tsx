import type { Metadata } from 'next';
import Image from 'next/image';
import { connection } from 'next/server';
import { Suspense } from 'react';

import { AppointmentForm } from '@/components/site/forms/appointment-form';
import { PageIntro } from '@/components/site/page-intro';
import { Container } from '@/components/ui/container';
import { getProductBySlug } from '@/server/queries/catalog';
import { getStores } from '@/server/queries/content';

export const metadata: Metadata = {
  title: 'Agendar visita privada',
  description:
    'Agende uma visita privada ao ateliê Mussoi para conhecer as peças com um especialista.',
};

export default function AppointmentPage({
  searchParams,
}: PageProps<'/agendamento'>) {
  return (
    <Container className='pb-20'>
      <PageIntro title='Agendar visita privada'>
        Atendimento individual, com tempo para experimentar, comparar pedras e
        desenhar detalhes. Confirmamos o horário em até um dia útil.
      </PageIntro>
      <div className='grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20'>
        <div className='relative hidden aspect-[4/5] overflow-hidden bg-areia lg:block'>
          <Image
            src='https://images.unsplash.com/photo-1772442125263-c9dd28bbd938?auto=format&fit=crop&w=1400&q=80'
            alt='Especialista analisando uma joia na bancada'
            fill
            sizes='45vw'
            className='object-cover'
          />
        </div>
        <Suspense
          fallback={<div className='min-h-96 animate-pulse bg-areia' />}>
          <AppointmentFormLoader searchParams={searchParams} />
        </Suspense>
      </div>
    </Container>
  );
}

async function AppointmentFormLoader({
  searchParams,
}: Pick<PageProps<'/agendamento'>, 'searchParams'>) {
  const params = await searchParams;
  await connection();
  const slug = typeof params.produto === 'string' ? params.produto : undefined;
  const reason = typeof params.motivo === 'string' ? params.motivo : undefined;
  const [stores, product] = await Promise.all([
    getStores(),
    slug ? getProductBySlug(slug) : null,
  ]);

  const tomorrow = isoDateFromToday(1);

  return (
    <AppointmentForm
      stores={stores.map(({ id, name, city }) => ({ id, name, city }))}
      productSlug={product?.slug}
      productName={product ? `${product.name} (${product.sku})` : undefined}
      defaultMessage={
        reason === 'personalizar'
          ? 'Quero personalizar um anel de noivado.'
          : undefined
      }
      minDate={tomorrow}
    />
  );
}

/** YYYY-MM-DD a number of days from now; only called after `connection()`, at request time. */
function isoDateFromToday(days: number) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
}
