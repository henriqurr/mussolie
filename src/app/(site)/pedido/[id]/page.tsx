import { eq } from 'drizzle-orm';
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { z } from 'zod';

import { Sparkle } from '@/components/brand/sparkle';
import { Button, ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { formatPrice } from '@/lib/format';
import { simulatePixPayment } from '@/server/actions/checkout';
import { db } from '@/server/db/client';
import { orders } from '@/server/db/schema';

export const metadata: Metadata = {
  title: 'Pedido',
  robots: { index: false },
};

const STATUS_COPY: Record<string, { title: string; text: string }> = {
  pago: {
    title: 'Pedido confirmado',
    text: 'Pagamento aprovado. Enviamos os detalhes para o seu e-mail.',
  },
  pendente: {
    title: 'Aguardando pagamento',
    text: 'Pague o Pix abaixo para confirmar o pedido.',
  },
  recusado: {
    title: 'Pagamento recusado',
    text: 'Nenhum valor foi cobrado. Tente novamente com outra forma de pagamento.',
  },
  enviado: { title: 'Pedido enviado', text: 'Sua joia está a caminho.' },
  entregue: {
    title: 'Pedido entregue',
    text: 'Esperamos que você aproveite sua joia.',
  },
  cancelado: {
    title: 'Pedido cancelado',
    text: 'Fale com um consultor se tiver dúvidas.',
  },
};

export default function OrderPage({ params }: PageProps<'/pedido/[id]'>) {
  return (
    <Container className='max-w-3xl pb-20'>
      <Suspense
        fallback={<div className='mt-14 h-96 animate-pulse bg-areia' />}>
        <OrderContent params={params} />
      </Suspense>
    </Container>
  );
}

async function OrderContent({
  params,
}: Pick<PageProps<'/pedido/[id]'>, 'params'>) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  // The unguessable order id in the URL is the access token for this page.
  const order = await db.query.orders.findFirst({
    where: eq(orders.id, id),
    with: { items: true, payments: true },
  });
  if (!order) notFound();

  const copy = STATUS_COPY[order.status] ?? STATUS_COPY.pendente;
  const payment = order.payments.at(-1);
  const pix = (payment?.payload as { pix?: { copyPaste: string } } | null)?.pix;

  return (
    <div className='flex flex-col items-center pt-14 text-center'>
      <Sparkle className='size-6 animate-glint text-bordo' />
      <h1 className='heading-display mt-5 text-2xl'>{copy.title}</h1>
      <p className='mt-2 text-sm text-fg-muted'>Pedido #{order.number}</p>
      <p className='mt-4 max-w-md text-sm text-fg-muted'>{copy.text}</p>

      {order.status === 'pendente' && pix ? (
        <div className='mt-10 w-full border border-line p-8 text-left'>
          <p className='mb-3 text-sm'>Pix copia e cola</p>
          <code className='block bg-areia p-4 text-xs break-all'>
            {pix.copyPaste}
          </code>
          {payment?.provider === 'mock' ? (
            <form action={simulatePixPayment} className='mt-6'>
              <input type='hidden' name='orderId' value={order.id} />
              <Button type='submit' variant='dark' size='sm'>
                Simular pagamento do Pix
              </Button>
              <p className='mt-2 text-xs text-fg-muted'>
                Disponível apenas no ambiente de teste.
              </p>
            </form>
          ) : null}
        </div>
      ) : null}

      <ul className='mt-10 w-full divide-y divide-line border-y border-line text-left'>
        {order.items.map((item) => (
          <li key={item.id} className='flex items-center gap-4 py-4'>
            <div className='relative size-16 shrink-0 bg-areia'>
              {item.image ? (
                <Image
                  src={item.image}
                  alt=''
                  fill
                  sizes='64px'
                  className='object-cover'
                />
              ) : null}
            </div>
            <div className='flex-1'>
              <p className='text-sm'>{item.name}</p>
              <p className='text-xs text-fg-muted'>{item.description}</p>
            </div>
            <p className='text-sm'>
              {item.quantity}x {formatPrice(item.unitPriceCents)}
            </p>
          </li>
        ))}
      </ul>
      <dl className='mt-6 w-full space-y-2 text-sm'>
        <div className='flex justify-between'>
          <dt className='text-fg-muted'>Subtotal</dt>
          <dd>{formatPrice(order.subtotalCents)}</dd>
        </div>
        <div className='flex justify-between'>
          <dt className='text-fg-muted'>Entrega</dt>
          <dd>
            {order.shippingCents ? formatPrice(order.shippingCents) : 'Grátis'}
          </dd>
        </div>
        <div className='flex justify-between text-base'>
          <dt>Total</dt>
          <dd>{formatPrice(order.totalCents)}</dd>
        </div>
      </dl>
      <ButtonLink
        href={order.status === 'recusado' ? '/sacola' : '/'}
        variant='outline'
        className='mt-12'>
        {order.status === 'recusado'
          ? 'Voltar para a sacola'
          : 'Continuar navegando'}
      </ButtonLink>
    </div>
  );
}
