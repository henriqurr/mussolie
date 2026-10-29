import 'server-only';
import { asc, eq, sql } from 'drizzle-orm';
import { cookies } from 'next/headers';

import { subtotalCents } from '@/lib/cart-math';
import { PriceMode, PublishStatus } from '@/lib/catalog';
import { db } from '@/server/db/client';
import { cartItems, carts, productVariants } from '@/server/db/schema';

export const CART_COOKIE = 'mussoi_cart';
const UUID = /^[0-9a-f-]{36}$/i;

export async function getCartId() {
  const value = (await cookies()).get(CART_COOKIE)?.value;
  return value && UUID.test(value) ? value : null;
}

/** Returns the visitor's cart id, creating the cart and cookie when missing. Server Actions only. */
export async function ensureCartId() {
  const existing = await getCartId();
  if (existing) {
    const [row] = await db
      .select({ id: carts.id })
      .from(carts)
      .where(eq(carts.id, existing));
    if (row) return row.id;
  }
  const [cart] = await db.insert(carts).values({}).returning({ id: carts.id });
  (await cookies()).set(CART_COOKIE, cart.id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  return cart.id;
}

export async function getCartCount() {
  const cartId = await getCartId();
  if (!cartId) return 0;
  const [row] = await db
    .select({
      count: sql<number>`coalesce(sum(${cartItems.quantity}), 0)::int`,
    })
    .from(cartItems)
    .where(eq(cartItems.cartId, cartId));
  return row?.count ?? 0;
}

export async function getCart() {
  const cartId = await getCartId();
  if (!cartId) return { id: null, lines: [], subtotalCents: 0, count: 0 };

  const items = await db.query.cartItems.findMany({
    where: eq(cartItems.cartId, cartId),
    orderBy: [asc(cartItems.id)],
    with: {
      variant: {
        with: {
          product: {
            columns: {
              id: true,
              slug: true,
              name: true,
              sku: true,
              sellOnline: true,
              status: true,
              priceMode: true,
            },
            with: {
              images: {
                columns: { url: true, alt: true },
                orderBy: (i, { asc }) => [asc(i.sortOrder)],
                limit: 1,
              },
            },
          },
        },
      },
    },
  });

  const lines = items
    .filter(
      (item) =>
        item.variant.product.status === PublishStatus.Published &&
        item.variant.product.sellOnline &&
        item.variant.product.priceMode === PriceMode.Display
    )
    .map((item) => ({
      id: item.id,
      quantity: item.quantity,
      variantId: item.variantId,
      unitPriceCents: item.variant.priceCents,
      stock: item.variant.stock,
      metal: item.variant.metal,
      karat: item.variant.karat,
      width: item.variant.width,
      variantSku: item.variant.sku,
      product: item.variant.product,
      image: item.variant.product.images[0] ?? null,
    }));

  return {
    id: cartId,
    lines,
    subtotalCents: subtotalCents(lines),
    count: lines.reduce((sum, l) => sum + l.quantity, 0),
  };
}

export type Cart = Awaited<ReturnType<typeof getCart>>;
export type CartLine = Cart['lines'][number];

export async function getVariantForCart(variantId: number) {
  return db.query.productVariants.findFirst({
    where: eq(productVariants.id, variantId),
    with: {
      product: {
        columns: {
          sellOnline: true,
          status: true,
          priceMode: true,
          slug: true,
        },
      },
    },
  });
}
