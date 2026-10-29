'use server';

import { z } from 'zod';

import { listProducts } from '@/server/queries/catalog';

const slugsSchema = z.array(z.string().max(200)).max(100);

/** Product cards for the favorites saved in the visitor's browser. */
export async function getFavoriteProducts(slugs: string[]) {
  const parsed = slugsSchema.safeParse(slugs);
  if (!parsed.success || !parsed.data.length) return [];
  const wanted = new Set(parsed.data);
  const products = await listProducts({});
  return products.filter((p) => wanted.has(p.slug));
}
