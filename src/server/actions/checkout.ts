'use server';

import { eq, sql } from 'drizzle-orm';
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { after } from 'next/server';
import { z } from 'zod';

import { format, messages } from '@/i18n';
import { shippingCents } from '@/lib/cart-math';
import { metalLabel } from '@/lib/catalog';
import { formatPrice } from '@/lib/format';
import {
  checkoutSchema,
  formDataToObject,
  formValues,
  validationError,
  type FormState,
} from '@/lib/validators/forms';
import { getCart } from '@/server/cart';
import { db } from '@/server/db/client';
import {
  cartItems,
  orderItems,
  OrderStatus,
  orders,
  payments,
  productVariants,
} from '@/server/db/schema';
import { getSettings } from '@/server/queries/content';
import { TAGS } from '@/server/queries/tags';
import { email } from '@/server/services/email';
import { getPaymentProvider } from '@/server/services/payment';
import { PaymentStatus } from '@/server/services/payment/types';

export async function placeOrder(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const values = formValues(formData, ['cardNumber', 'cardCvv']);
  const fail = (message: string): FormState => ({
    status: 'error',
    message,
    values,
  });

  const parsed = checkoutSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return validationError(parsed.error, undefined, values);
  const input = parsed.data;

  const [cart, shippingConfig, paymentConfig] = await Promise.all([
    getCart(),
    getSettings('shipping'),
    getSettings('payment'),
  ]);
  if (!cart.id || !cart.lines.length) {
    return fail(messages.checkout.emptyCart);
  }
  const outOfStock = cart.lines.find((line) => line.quantity > line.stock);
  if (outOfStock) {
    return fail(
      format(messages.checkout.stock, {
        name: outOfStock.product.name,
        stock: outOfStock.stock,
      })
    );
  }
  if (input.paymentMethod === 'pix' && !paymentConfig.pixEnabled) {
    return fail(messages.checkout.pixUnavailable);
  }
  if (input.paymentMethod === 'cartao' && !paymentConfig.cardEnabled) {
    return fail(messages.checkout.cardUnavailable);
  }
  if (input.shippingMethod === 'retirada' && !shippingConfig.storePickup) {
    return fail(messages.checkout.pickupUnavailable);
  }

  const shipping = shippingCents(
    input.shippingMethod,
    cart.subtotalCents,
    shippingConfig
  );
  const total = cart.subtotalCents + shipping;

  const [order] = await db
    .insert(orders)
    .values({
      customerName: input.name,
      customerEmail: input.email,
      customerPhone: input.phone,
      customerDocument: input.document,
      address: {
        zip: input.zip,
        street: input.street,
        number: input.number,
        complement: input.complement || undefined,
        district: input.district,
        city: input.city,
        state: input.state.toUpperCase(),
      },
      shippingMethod: input.shippingMethod,
      shippingCents: shipping,
      subtotalCents: cart.subtotalCents,
      totalCents: total,
      paymentMethod: input.paymentMethod,
    })
    .returning({ id: orders.id, number: orders.number });

  await db.insert(orderItems).values(
    cart.lines.map((line) => ({
      orderId: order.id,
      productId: line.product.id,
      variantId: line.variantId,
      name: line.product.name,
      sku: line.variantSku,
      description: [metalLabel(line.metal), line.karat, line.width]
        .filter(Boolean)
        .join(', '),
      image: line.image?.url ?? null,
      unitPriceCents: line.unitPriceCents,
      quantity: line.quantity,
    }))
  );

  const provider = getPaymentProvider(paymentConfig);
  const result = await provider.createPayment({
    orderId: order.id,
    amountCents: total,
    method: input.paymentMethod,
    installments: input.paymentMethod === 'cartao' ? input.installments : 1,
    customer: {
      name: input.name,
      email: input.email,
      document: input.document,
    },
    card:
      input.paymentMethod === 'cartao'
        ? {
            number: input.cardNumber,
            holder: input.cardName,
            expiry: input.cardExpiry,
            cvv: input.cardCvv,
          }
        : undefined,
  });

  await db.insert(payments).values({
    orderId: order.id,
    provider: provider.id,
    method: input.paymentMethod,
    status: result.status,
    amountCents: total,
    externalId: result.externalId,
    payload: { ...result.details, pix: result.pix },
  });

  if (result.status === PaymentStatus.Declined) {
    await db
      .update(orders)
      .set({ status: OrderStatus.Declined })
      .where(eq(orders.id, order.id));
    return fail(result.message ?? messages.checkout.paymentDeclined);
  }

  if (result.status === PaymentStatus.Approved) {
    await db
      .update(orders)
      .set({ status: OrderStatus.Paid })
      .where(eq(orders.id, order.id));
    await decrementStock(cart.lines);
  }
  await db.delete(cartItems).where(eq(cartItems.cartId, cart.id));

  after(() =>
    email.send({
      to: input.email,
      subject: format(messages.checkout.orderEmailSubject, {
        number: order.number,
      }),
      text: format(messages.checkout.orderEmailBody, {
        name: input.name,
        number: order.number,
        total: formatPrice(total),
      }),
    })
  );

  redirect(`/pedido/${order.id}`);
}

async function decrementStock(
  lines: { variantId: number; quantity: number }[]
) {
  for (const line of lines) {
    await db
      .update(productVariants)
      .set({
        stock: sql`greatest(${productVariants.stock} - ${line.quantity}, 0)`,
      })
      .where(eq(productVariants.id, line.variantId));
  }
  updateTag(TAGS.products);
}

/** Mock-only: simulates the gateway webhook confirming a Pix payment. */
export async function simulatePixPayment(formData: FormData) {
  const orderId = z.uuid().safeParse(formData.get('orderId'));
  if (!orderId.success) return;

  const paymentConfig = await getSettings('payment');
  if (paymentConfig.provider !== 'mock') return;

  const order = await db.query.orders.findFirst({
    where: eq(orders.id, orderId.data),
    with: { items: true },
  });
  if (!order || order.status !== OrderStatus.Pending) return;

  await db
    .update(orders)
    .set({ status: OrderStatus.Paid })
    .where(eq(orders.id, order.id));
  await db
    .update(payments)
    .set({ status: PaymentStatus.Approved })
    .where(eq(payments.orderId, order.id));
  await decrementStock(
    order.items.flatMap((i) =>
      i.variantId != null
        ? [{ variantId: i.variantId, quantity: i.quantity }]
        : []
    )
  );
  redirect(`/pedido/${order.id}`);
}
