import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

import { CategoryGroup, Metal, PriceMode, PublishStatus } from '@/lib/catalog';

export const categoryGroupEnum = pgEnum('category_group', [
  CategoryGroup.Bridal,
  CategoryGroup.Jewelry,
]);
export const metalEnum = pgEnum('metal', [
  Metal.YellowGold,
  Metal.WhiteGold,
  Metal.RoseGold,
  Metal.Platinum,
]);
export const priceModeEnum = pgEnum('price_mode', [
  PriceMode.Display,
  PriceMode.OnRequest,
]);
export const publishStatusEnum = pgEnum('publish_status', [
  PublishStatus.Draft,
  PublishStatus.Published,
]);
export const relationKindEnum = pgEnum('relation_kind', [
  'matching',
  'complete_look',
  'related',
]);

export const timestamps = {
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at')
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  group: categoryGroupEnum('group').notNull(),
  description: text('description'),
  image: text('image'),
  bannerImage: text('banner_image'),
  sortOrder: integer('sort_order').notNull().default(0),
  showInMenu: boolean('show_in_menu').notNull().default(true),
  seoTitle: text('seo_title'),
  seoDescription: text('seo_description'),
  ...timestamps,
});

export const collections = pgTable('collections', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description'),
  image: text('image'),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
});

export const products = pgTable(
  'products',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    sku: text('sku').notNull().unique(),
    name: text('name').notNull(),
    subtitle: text('subtitle'),
    /** HTML produced by the CMS rich text editor. */
    description: text('description'),
    categoryId: integer('category_id')
      .notNull()
      .references(() => categories.id, { onDelete: 'restrict' }),
    collectionId: integer('collection_id').references(() => collections.id, {
      onDelete: 'set null',
    }),
    style: text('style'),
    shapes: text('shapes').array().notNull().default([]),
    priceMode: priceModeEnum('price_mode').notNull().default(PriceMode.Display),
    sellOnline: boolean('sell_online').notNull().default(false),
    featured: boolean('featured').notNull().default(false),
    isNew: boolean('is_new').notNull().default(false),
    status: publishStatusEnum('status').notNull().default(PublishStatus.Draft),
    seoTitle: text('seo_title'),
    seoDescription: text('seo_description'),
    ...timestamps,
  },
  (t) => [
    index('products_category_idx').on(t.categoryId),
    index('products_status_idx').on(t.status),
  ]
);

export const productVariants = pgTable(
  'product_variants',
  {
    id: serial('id').primaryKey(),
    productId: integer('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    sku: text('sku').notNull(),
    metal: metalEnum('metal').notNull(),
    karat: text('karat').notNull().default('18K'),
    width: text('width'),
    priceCents: integer('price_cents').notNull(),
    stock: integer('stock').notNull().default(0),
    isDefault: boolean('is_default').notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(0),
  },
  (t) => [index('variants_product_idx').on(t.productId)]
);

export const productImages = pgTable(
  'product_images',
  {
    id: serial('id').primaryKey(),
    productId: integer('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    url: text('url').notNull(),
    alt: text('alt'),
    metal: metalEnum('metal'),
    sortOrder: integer('sort_order').notNull().default(0),
  },
  (t) => [index('images_product_idx').on(t.productId)]
);

export const productRelations = pgTable(
  'product_relations',
  {
    productId: integer('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    relatedId: integer('related_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    kind: relationKindEnum('kind').notNull(),
  },
  (t) => [primaryKey({ columns: [t.productId, t.relatedId, t.kind] })]
);

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const collectionsRelations = relations(collections, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  collection: one(collections, {
    fields: [products.collectionId],
    references: [collections.id],
  }),
  variants: many(productVariants),
  images: many(productImages),
  relations: many(productRelations, { relationName: 'source' }),
}));

export const productVariantsRelations = relations(
  productVariants,
  ({ one }) => ({
    product: one(products, {
      fields: [productVariants.productId],
      references: [products.id],
    }),
  })
);

export const productImagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, {
    fields: [productImages.productId],
    references: [products.id],
  }),
}));

export const productRelationsRelations = relations(
  productRelations,
  ({ one }) => ({
    product: one(products, {
      fields: [productRelations.productId],
      references: [products.id],
      relationName: 'source',
    }),
    related: one(products, {
      fields: [productRelations.relatedId],
      references: [products.id],
    }),
  })
);
