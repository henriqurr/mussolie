import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';

import { CartLineControls } from '@/components/site/cart/cart-line-controls';
import { PageIntro } from '@/components/site/page-intro';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { metalLabel } from '@/lib/catalog';
import { formatPrice } from '@/lib/format';
import { getCart } from '@/server/cart';
import { getSettings } from '@/server/queries/content';

export const metadata: Metadata = {
  title: 'Sacola',
  robots: { index: false },
};

export default function CartPage() {
  return (
    <Container className='pb-20'>
      <PageIntro title='Sacola' />
      <Suspense fallback={<div className='h-64 animate-pulse bg-areia' />}>
        <CartContent />
      </Suspense>
    </Container>
  );
}

async function CartContent() {
  const [cart, shipping] = await Promise.all([
    getCart(),
    getSettings('shipping'),
  ]);

  if (!cart.lines.length) {
    return (
      <div className='flex flex-col items-center gap-5 py-10 text-center'>
        <p className='text-sm text-fg-muted'>Sua sacola está vazia.</p>
        <ButtonLink href='/aliancas' variant='outline'>
          Ver alianças
        </ButtonLink>
      </div>
    );
  }

  const missingForFree = shipping.freeShippingFromCents - cart.subtotalCents;

  return (
    <div className='grid gap-12 lg:grid-cols-[1fr_380px]'>
      <ul className='divide-y divide-line border-y border-line'>
        {cart.lines.map((line) => (
          <li key={line.id} className='flex gap-5 py-6'>
            <Link
              href={`/produtos/${line.product.slug}`}
              className='relative size-28 shrink-0 overflow-hidden bg-areia sm:size-32'>
              {line.image ? (
                <Image
                  src={line.image.url}
                  alt={line.image.alt ?? line.product.name}
                  fill
                  sizes='128px'
                  className='object-cover'
                />
              ) : null}
            </Link>
            <div className='flex flex-1 flex-col gap-1'>
              <div className='flex justify-between gap-4'>
                <Link
                  href={`/produtos/${line.product.slug}`}
                  className='nav-caps hover:text-bordo'>
                  {line.product.name}
                </Link>
                <p className='text-sm'>
                  {formatPrice(line.unitPriceCents * line.quantity)}
                </p>
              </div>
              <p className='text-xs text-fg-muted'>
                {[metalLabel(line.metal), line.karat, line.width]
                  .filter(Boolean)
                  .join(', ')}
              </p>
              <p className='text-xs text-fg-muted'>{line.variantSku}</p>
              <div className='mt-auto pt-3'>
                <CartLineControls
                  itemId={line.id}
                  quantity={line.quantity}
                  max={line.stock}
                />
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className='h-fit bg-areia p-8 lg:sticky lg:top-40'>
        <h2 className='heading-display mb-6 text-base'>Resumo</h2>
        <dl className='space-y-3 text-sm'>
          <div className='flex justify-between'>
            <dt className='text-fg-muted'>Subtotal</dt>
            <dd>{formatPrice(cart.subtotalCents)}</dd>
          </div>
          <div className='flex justify-between'>
            <dt className='text-fg-muted'>Entrega</dt>
            <dd className='text-fg-muted'>Calculada no checkout</dd>
          </div>
        </dl>
        {missingForFree > 0 ? (
          <p className='mt-5 text-xs text-fg-muted'>
            Faltam {formatPrice(missingForFree)} para a entrega segura grátis.
          </p>
        ) : (
          <p className='mt-5 text-xs text-bordo'>
            Sua compra tem entrega segura grátis.
          </p>
        )}
        <ButtonLink
          href='/checkout'
          variant='primary'
          size='lg'
          className='mt-6 w-full'>
          Finalizar compra
        </ButtonLink>
        <p className='mt-4 text-center text-xs text-fg-muted'>
          Pagamento com Pix ou cartão em até 10x.
        </p>
      </aside>
    </div>
  );
}
