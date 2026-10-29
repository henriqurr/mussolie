import 'server-only';
import { and, asc, eq, ilike, inArray, or, sql, type SQL } from 'drizzle-orm';
import { cacheLife, cacheTag } from 'next/cache';

import {
  CategoryGroup,
  PublishStatus,
  SortOption,
  type Metal,
} from '@/lib/catalog';
import { db } from '@/server/db/client';
import {
  categories,
  collections,
  productRelations,
  products,
  productVariants,
} from '@/server/db/schema';

import { TAGS } from './tags';

export type ProductFilters = {
  categoryId?: number;
  collectionId?: number;
  style?: string;
  shape?: string;
  metal?: string;
  q?: string;
  sort?: SortOption;
  onlyNew?: boolean;
  onlyFeatured?: boolean;
  limit?: number;
};

export type ProductCard = Awaited<ReturnType<typeof listProducts>>[number];

export async function getMenu() {
  'use cache';
  cacheLife('hours');
  cacheTag(TAGS.catalog);

  const [categoryRows, collectionRows] = await Promise.all([
    db
      .select()
      .from(categories)
      .where(eq(categories.showInMenu, true))
      .orderBy(asc(categories.sortOrder), asc(categories.name)),
    db
      .select()
      .from(collections)
      .orderBy(asc(collections.sortOrder), asc(collections.name)),
  ]);

  return {
    bridal: categoryRows.filter((c) => c.group === CategoryGroup.Bridal),
    jewelry: categoryRows.filter((c) => c.group === CategoryGroup.Jewelry),
    collections: collectionRows,
  };
}

export async function getCategoryBySlug(slug: string) {
  'use cache';
  cacheLife('hours');
  cacheTag(TAGS.catalog);

  const [row] = await db
    .select()
    .from(categories)
    .where(eq(categories.slug, slug));
  return row ?? null;
}

export async function getCollectionBySlug(slug: string) {
  'use cache';
  cacheLife('hours');
  cacheTag(TAGS.catalog);

  const [row] = await db
    .select()
    .from(collections)
    .where(eq(collections.slug, slug));
  return row ?? null;
}

export async function getCategoriesByGroup(group: CategoryGroup) {
  'use cache';
  cacheLife('hours');
  cacheTag(TAGS.catalog);

  return db
    .select()
    .from(categories)
    .where(eq(categories.group, group))
    .orderBy(asc(categories.sortOrder));
}

function buildWhere(filters: ProductFilters) {
  const conditions: SQL[] = [eq(products.status, PublishStatus.Published)];
  if (filters.categoryId)
    conditions.push(eq(products.categoryId, filters.categoryId));
  if (filters.collectionId)
    conditions.push(eq(products.collectionId, filters.collectionId));
  if (filters.style) conditions.push(eq(products.style, filters.style));
  if (filters.shape)
    conditions.push(sql`${filters.shape} = ANY(${products.shapes})`);
  if (filters.onlyNew) conditions.push(eq(products.isNew, true));
  if (filters.onlyFeatured) conditions.push(eq(products.featured, true));
  if (filters.metal) {
    conditions.push(
      inArray(
        products.id,
        db
          .select({ id: productVariants.productId })
          .from(productVariants)
          .where(eq(productVariants.metal, filters.metal as Metal))
      )
    );
  }
  if (filters.q) {
    const term = `%${filters.q}%`;
    const search = or(
      ilike(products.name, term),
      ilike(products.sku, term),
      ilike(products.subtitle, term)
    );
    if (search) conditions.push(search);
  }
  return and(...conditions);
}

export async function listProducts(filters: ProductFilters = {}) {
  'use cache';
  cacheLife('hours');
  cacheTag(TAGS.products, TAGS.catalog);

  const rows = await db.query.products.findMany({
    where: buildWhere(filters),
    columns: {
      id: true,
      slug: true,
      sku: true,
      name: true,
      subtitle: true,
      priceMode: true,
      sellOnline: true,
      isNew: true,
      featured: true,
      createdAt: true,
    },
    with: {
      variants: {
        columns: { metal: true, priceCents: true },
        orderBy: [asc(productVariants.sortOrder)],
      },
      images: {
        columns: { url: true, alt: true },
        orderBy: (i, { asc }) => [asc(i.sortOrder)],
        limit: 2,
      },
    },
  });

  const cards = rows.map(({ variants, ...product }) => ({
    ...product,
    minPriceCents: variants.length
      ? Math.min(...variants.map((v) => v.priceCents))
      : null,
    metals: [...new Set(variants.map((v) => v.metal))],
  }));

  const sort = filters.sort ?? SortOption.Featured;
  cards.sort((a, b) => {
    switch (sort) {
      case SortOption.PriceAsc:
        return (a.minPriceCents ?? Infinity) - (b.minPriceCents ?? Infinity);
      case SortOption.PriceDesc:
        return (b.minPriceCents ?? 0) - (a.minPriceCents ?? 0);
      case SortOption.Newest:
        return (
          Number(b.isNew) - Number(a.isNew) ||
          b.createdAt.getTime() - a.createdAt.getTime()
        );
      default:
        return Number(b.featured) - Number(a.featured) || a.id - b.id;
    }
  });

  return filters.limit ? cards.slice(0, filters.limit) : cards;
}

/** Filter options that actually have products, scoped to a category or collection. */
export async function getFacets(scope: {
  categoryId?: number;
  collectionId?: number;
}) {
  'use cache';
  cacheLife('hours');
  cacheTag(TAGS.products, TAGS.catalog);

  const where = buildWhere(scope);
  const rows = await db
    .select({
      style: products.style,
      shapes: products.shapes,
      collectionId: products.collectionId,
      metal: productVariants.metal,
    })
    .from(products)
    .innerJoin(productVariants, eq(productVariants.productId, products.id))
    .where(where);

  const collectionIds = [
    ...new Set(
      rows.map((r) => r.collectionId).filter((id): id is number => !!id)
    ),
  ];
  const collectionRows = collectionIds.length
    ? await db
        .select({
          id: collections.id,
          slug: collections.slug,
          name: collections.name,
        })
        .from(collections)
        .where(inArray(collections.id, collectionIds))
        .orderBy(asc(collections.sortOrder))
    : [];

  return {
    styles: [
      ...new Set(rows.map((r) => r.style).filter((s): s is string => !!s)),
    ],
    shapes: [...new Set(rows.flatMap((r) => r.shapes))],
    metals: [...new Set(rows.map((r) => r.metal))],
    collections: collectionRows,
  };
}

export async function getProductBySlug(slug: string) {
  'use cache';
  cacheLife('hours');
  cacheTag(TAGS.products, TAGS.product(slug));

  const product = await db.query.products.findFirst({
    where: and(
      eq(products.slug, slug),
      eq(products.status, PublishStatus.Published)
    ),
    with: {
      category: true,
      collection: true,
      variants: { orderBy: [asc(productVariants.sortOrder)] },
      images: { orderBy: (i, { asc }) => [asc(i.sortOrder)] },
    },
  });
  return product ?? null;
}

export type ProductDetail = NonNullable<
  Awaited<ReturnType<typeof getProductBySlug>>
>;

export async function getRelatedProducts(productId: number) {
  'use cache';
  cacheLife('hours');
  cacheTag(TAGS.products);

  const relations = await db
    .select({
      relatedId: productRelations.relatedId,
      kind: productRelations.kind,
    })
    .from(productRelations)
    .where(eq(productRelations.productId, productId));

  const ids = [...new Set(relations.map((r) => r.relatedId))];
  if (!ids.length) return { matching: [], complete_look: [], related: [] };

  const cards = await listProducts({});
  const byId = new Map(cards.map((c) => [c.id, c]));
  const pick = (kind: (typeof relations)[number]['kind']) =>
    relations
      .filter((r) => r.kind === kind)
      .map((r) => byId.get(r.relatedId))
      .filter((c): c is ProductCard => !!c)
      .slice(0, 10);

  return {
    matching: pick('matching'),
    complete_look: pick('complete_look'),
    related: pick('related'),
  };
}

export async function listProductSlugs() {
  'use cache';
  cacheLife('hours');
  cacheTag(TAGS.products);

  return db
    .select({ slug: products.slug, updatedAt: products.updatedAt })
    .from(products)
    .where(eq(products.status, PublishStatus.Published));
}
