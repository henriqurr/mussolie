'use server';

import { and, eq, sql } from 'drizzle-orm';
import { refresh } from 'next/cache';
import { z } from 'zod';

import { messages } from '@/i18n';
import { PriceMode, PublishStatus } from '@/lib/catalog';
import type { FormState } from '@/lib/validators/forms';
import { ensureCartId, getCartId, getVariantForCart } from '@/server/cart';
import { db } from '@/server/db/client';
import { cartItems } from '@/server/db/schema';

const MAX_PER_ITEM = 5;

const addSchema = z.object({
  variantId: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().min(1).max(MAX_PER_ITEM).default(1),
});

export async function addToCart(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const parsed = addSchema.safeParse({
    variantId: formData.get('variantId'),
    quantity: formData.get('quantity') ?? 1,
  });
  if (!parsed.success)
    return { status: 'error', message: messages.product.chooseOptions };

  const variant = await getVariantForCart(parsed.data.variantId);
  if (
    !variant ||
    variant.product.status !== PublishStatus.Published ||
    !variant.product.sellOnline ||
    variant.product.priceMode !== PriceMode.Display
  ) {
    return {
      status: 'error',
      message: messages.product.unavailable,
    };
  }
  if (variant.stock < 1) {
    return {
      status: 'error',
      message: messages.product.madeToOrder,
    };
  }

  const cartId = await ensureCartId();
  await db
    .insert(cartItems)
    .values({ cartId, variantId: variant.id, quantity: parsed.data.quantity })
    .onConflictDoUpdate({
      target: [cartItems.cartId, cartItems.variantId],
      set: {
        quantity: sql`least(${cartItems.quantity} + ${parsed.data.quantity}, ${Math.min(MAX_PER_ITEM, variant.stock)})`,
      },
    });

  refresh();
  return { status: 'success', message: messages.product.added };
}

const updateSchema = z.object({
  itemId: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().min(0).max(MAX_PER_ITEM),
});

export async function updateCartItem(formData: FormData) {
  const parsed = updateSchema.safeParse({
    itemId: formData.get('itemId'),
    quantity: formData.get('quantity'),
  });
  const cartId = await getCartId();
  if (!parsed.success || !cartId) return;

  const where = and(
    eq(cartItems.id, parsed.data.itemId),
    eq(cartItems.cartId, cartId)
  );
  if (parsed.data.quantity === 0) await db.delete(cartItems).where(where);
  else
    await db
      .update(cartItems)
      .set({ quantity: parsed.data.quantity })
      .where(where);
  refresh();
}

export async function removeCartItem(formData: FormData) {
  const itemId = Number(formData.get('itemId'));
  const cartId = await getCartId();
  if (!Number.isInteger(itemId) || !cartId) return;
  await db
    .delete(cartItems)
    .where(and(eq(cartItems.id, itemId), eq(cartItems.cartId, cartId)));
  refresh();
}
