import { eq } from 'drizzle-orm';
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { z } from 'zod';

import { Sparkle } from '@/components/brand/sparkle';
import { Button, ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { format, messages } from '@/i18n';
import { formatPrice } from '@/lib/format';
import { simulatePixPayment } from '@/server/actions/checkout';
import { db } from '@/server/db/client';
import { OrderStatus, orders } from '@/server/db/schema';

export const metadata: Metadata = {
  title: messages.meta.order,
  robots: { index: false },
};

const STATUS_COPY: Record<OrderStatus, { title: string; text: string }> = {
  [OrderStatus.Paid]: {
    title: messages.order.paidTitle,
    text: messages.order.paidText,
  },
  [OrderStatus.Pending]: {
    title: messages.order.pendingTitle,
    text: messages.order.pendingText,
  },
  [OrderStatus.Declined]: {
    title: messages.order.declinedTitle,
    text: messages.order.declinedText,
  },
  [OrderStatus.Shipped]: {
    title: messages.order.shippedTitle,
    text: messages.order.shippedText,
  },
  [OrderStatus.Delivered]: {
    title: messages.order.deliveredTitle,
    text: messages.order.deliveredText,
  },
  [OrderStatus.Cancelled]: {
    title: messages.order.cancelledTitle,
    text: messages.order.cancelledText,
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

  const copy = STATUS_COPY[order.status] ?? STATUS_COPY[OrderStatus.Pending];
  const payment = order.payments.at(-1);
  const pix = (payment?.payload as { pix?: { copyPaste: string } } | null)?.pix;

  return (
    <div className='flex flex-col items-center pt-14 text-center'>
      <Sparkle className='size-6 animate-glint text-bordo' />
      <h1 className='heading-display mt-5 text-2xl'>{copy.title}</h1>
      <p className='mt-2 text-sm text-fg-muted'>
        {format(messages.order.number, { number: order.number })}
      </p>
      <p className='mt-4 max-w-md text-sm text-fg-muted'>{copy.text}</p>

      {order.status === OrderStatus.Pending && pix ? (
        <div className='mt-10 w-full border border-line p-8 text-left'>
          <p className='mb-3 text-sm'>{messages.order.pixCopy}</p>
          <code className='block bg-areia p-4 text-xs break-all'>
            {pix.copyPaste}
          </code>
          {payment?.provider === 'mock' ? (
            <form action={simulatePixPayment} className='mt-6'>
              <input type='hidden' name='orderId' value={order.id} />
              <Button type='submit' variant='dark' size='sm'>
                {messages.order.simulatePix}
              </Button>
              <p className='mt-2 text-xs text-fg-muted'>
                {messages.order.simulateNote}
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
          <dt className='text-fg-muted'>{messages.order.subtotal}</dt>
          <dd>{formatPrice(order.subtotalCents)}</dd>
        </div>
        <div className='flex justify-between'>
          <dt className='text-fg-muted'>{messages.order.shipping}</dt>
          <dd>
            {order.shippingCents
              ? formatPrice(order.shippingCents)
              : messages.order.free}
          </dd>
        </div>
        <div className='flex justify-between text-base'>
          <dt>{messages.order.total}</dt>
          <dd>{formatPrice(order.totalCents)}</dd>
        </div>
      </dl>
      <ButtonLink
        href={order.status === OrderStatus.Declined ? '/sacola' : '/'}
        variant='outline'
        className='mt-12'>
        {order.status === OrderStatus.Declined
          ? messages.order.backToCart
          : messages.order.continue}
      </ButtonLink>
    </div>
  );
}
