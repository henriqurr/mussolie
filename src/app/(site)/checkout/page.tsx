import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { CheckoutForm } from '@/components/site/cart/checkout-form';
import { PageIntro } from '@/components/site/page-intro';
import { Container } from '@/components/ui/container';
import { messages } from '@/i18n';
import { shippingOptions } from '@/lib/cart-math';
import { getCart } from '@/server/cart';
import { getSettings } from '@/server/queries/content';

export const metadata: Metadata = {
  title: messages.meta.checkout,
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <Container className='pb-20'>
      <PageIntro title={messages.meta.checkout} />
      <Suspense fallback={<div className='h-96 animate-pulse bg-areia' />}>
        <CheckoutContent />
      </Suspense>
    </Container>
  );
}

async function CheckoutContent() {
  const [cart, shipping, payment] = await Promise.all([
    getCart(),
    getSettings('shipping'),
    getSettings('payment'),
  ]);
  if (!cart.lines.length) redirect('/sacola');

  return (
    <CheckoutForm
      subtotalCents={cart.subtotalCents}
      shippingOptions={shippingOptions(cart.subtotalCents, shipping)}
      pixEnabled={payment.pixEnabled}
      cardEnabled={payment.cardEnabled}
      maxInstallments={payment.maxInstallments}
      isMock={payment.provider === 'mock'}
    />
  );
}
