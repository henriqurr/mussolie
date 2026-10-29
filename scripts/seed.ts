import { config } from 'dotenv';
import { sql } from 'drizzle-orm';

import {
  type CategoryGroup,
  type Metal,
  PriceMode,
  PublishStatus,
  type Shape,
  type Style,
} from '../src/lib/catalog';
import { createDatabase } from '../src/server/db/create';
import * as schema from '../src/server/db/schema';
import { createCredentialUser } from '../src/server/db/users';
import {
  CATEGORIES,
  COLLECTIONS,
  HOME_SECTIONS,
  PAGES,
  PRODUCTS,
  SETTINGS,
  STORES,
  img,
} from './seed-data';

config({ path: ['.env.local', '.env'] });

const METAL_PRICE_FACTOR = {
  'yellow-gold': 1,
  'white-gold': 1.04,
  'rose-gold': 1,
  'platinum': 1.35,
} as const;

async function main() {
  const reset = process.argv.includes('--reset');
  const db = createDatabase(process.env.DATABASE_URL);

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(schema.categories);
  if (count > 0 && !reset) {
    console.info(
      'Database already has content. Run `pnpm db:seed --reset` to replace it.'
    );
  } else {
    if (reset) {
      console.info('Clearing catalog and content…');
      await db.execute(sql`TRUNCATE TABLE
        product_relations, product_images, product_variants, products,
        categories, collections, home_sections, pages, stores, settings
        RESTART IDENTITY CASCADE`);
    }
    await seedContent(db);
  }

  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    const result = await createCredentialUser(db, {
      name: 'Administrador',
      email,
      password,
      role: 'admin',
    });
    console.info(
      result.created
        ? `Admin user created: ${email}`
        : `Admin user already exists: ${email}`
    );
  } else {
    console.warn('ADMIN_EMAIL/ADMIN_PASSWORD not set; no admin user created.');
  }
  process.exit(0);
}

async function seedContent(db: ReturnType<typeof createDatabase>) {
  const categoryRows = await db
    .insert(schema.categories)
    .values(
      CATEGORIES.map((c, index) => ({
        ...c,
        group: c.group as CategoryGroup,
        sortOrder: index,
      }))
    )
    .returning({ id: schema.categories.id, slug: schema.categories.slug });
  const categoryId = Object.fromEntries(
    categoryRows.map((c) => [c.slug, c.id])
  );

  const collectionRows = await db
    .insert(schema.collections)
    .values(COLLECTIONS.map((c, index) => ({ ...c, sortOrder: index })))
    .returning({ id: schema.collections.id, slug: schema.collections.slug });
  const collectionId = Object.fromEntries(
    collectionRows.map((c) => [c.slug, c.id])
  );

  const productIds: Record<string, number> = {};
  for (const p of PRODUCTS) {
    const [row] = await db
      .insert(schema.products)
      .values({
        slug: `${p.name}-${p.sku}`
          .normalize('NFD')
          .replace(/[̀-ͯ]/g, '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, ''),
        sku: p.sku,
        name: p.name,
        subtitle: p.subtitle,
        description: p.description,
        categoryId: categoryId[p.category],
        collectionId: p.collection ? collectionId[p.collection] : null,
        style: (p.style ?? null) as Style | null,
        shapes: (p.shapes ?? []) as Shape[],
        priceMode: (p.priceMode ?? PriceMode.Display) as PriceMode,
        sellOnline: p.sellOnline ?? false,
        featured: p.featured ?? false,
        isNew: p.isNew ?? false,
        status: PublishStatus.Published,
      })
      .returning({ id: schema.products.id });
    productIds[p.sku] = row.id;

    const metals = Object.keys(
      METAL_PRICE_FACTOR
    ) as (keyof typeof METAL_PRICE_FACTOR)[];
    const widths = p.widths ?? [null];
    let order = 0;
    await db.insert(schema.productVariants).values(
      metals.flatMap((metal) =>
        widths.map((width, wIndex) => ({
          productId: row.id,
          sku: `${p.sku}-${metal.slice(0, 2).toUpperCase()}${width ? `-${wIndex + 1}` : ''}`,
          metal: metal as Metal,
          karat: metal === 'platinum' ? 'PT950' : '18K',
          width,
          priceCents:
            Math.round(
              (p.basePrice * METAL_PRICE_FACTOR[metal] * (1 + wIndex * 0.12)) /
                1000
            ) * 1000,
          stock: p.sellOnline ? 5 : 0,
          isDefault: metal === 'yellow-gold' && wIndex === 0,
          sortOrder: order++,
        }))
      )
    );

    await db.insert(schema.productImages).values(
      p.photos.map((photo, index) => ({
        productId: row.id,
        url: img(photo, 1400),
        alt: `${p.name}, ${p.subtitle}`,
        sortOrder: index,
      }))
    );
  }

  // Relations: matching bands for engagement rings of the same collection, related by category.
  const relationRows: (typeof schema.productRelations.$inferInsert)[] = [];
  for (const p of PRODUCTS) {
    const source = productIds[p.sku];
    for (const other of PRODUCTS) {
      if (other.sku === p.sku) continue;
      const target = productIds[other.sku];
      if (
        p.category === 'aneis-de-noivado' &&
        other.category === 'aliancas' &&
        (other.collection === p.collection || !other.collection)
      ) {
        relationRows.push({
          productId: source,
          relatedId: target,
          kind: 'matching',
        });
      }
      if (other.category === p.category) {
        relationRows.push({
          productId: source,
          relatedId: target,
          kind: 'related',
        });
      }
      if (
        p.collection &&
        other.collection === p.collection &&
        other.category !== p.category &&
        CATEGORIES.find((c) => c.slug === other.category)?.group === 'jewelry'
      ) {
        relationRows.push({
          productId: source,
          relatedId: target,
          kind: 'complete_look',
        });
      }
    }
  }
  if (relationRows.length)
    await db.insert(schema.productRelations).values(relationRows);

  await db.insert(schema.homeSections).values(
    HOME_SECTIONS.map((s, index) => ({
      ...s,
      sortOrder: index,
      active: true,
    }))
  );

  await db.insert(schema.pages).values(
    PAGES.map((page) => ({
      slug: page.slug,
      title: page.title,
      excerpt: page.excerpt,
      content: page.content,
      coverImage: 'cover' in page ? page.cover : null,
      showInFooter: 'footer' in page ? Boolean(page.footer) : false,
      status: PublishStatus.Published,
    }))
  );

  await db
    .insert(schema.stores)
    .values(STORES.map((s, index) => ({ ...s, sortOrder: index })));

  await db
    .insert(schema.settings)
    .values(Object.entries(SETTINGS).map(([key, value]) => ({ key, value })));

  console.info(
    `Seeded ${CATEGORIES.length} categories, ${COLLECTIONS.length} collections, ${PRODUCTS.length} products, ${PAGES.length} pages.`
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
