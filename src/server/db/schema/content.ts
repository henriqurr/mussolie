import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

import { PublishStatus } from '@/lib/catalog';

import { publishStatusEnum, timestamps } from './catalog';

/**
 * Home page blocks. `data` is validated per `type` by the schemas in
 * `src/lib/validators/home.ts`, so the shape stays editable from the CMS.
 */
export const homeSections = pgTable('home_sections', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  type: text('type').notNull(),
  title: text('title').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  active: boolean('active').notNull().default(true),
  data: jsonb('data').notNull().$type<Record<string, unknown>>(),
  updatedAt: timestamp('updated_at')
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const pages = pgTable('pages', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  excerpt: text('excerpt'),
  /** HTML produced by the CMS rich text editor. */
  content: text('content').notNull().default(''),
  coverImage: text('cover_image'),
  status: publishStatusEnum('status').notNull().default(PublishStatus.Draft),
  showInFooter: boolean('show_in_footer').notNull().default(false),
  seoTitle: text('seo_title'),
  seoDescription: text('seo_description'),
  ...timestamps,
});

export const stores = pgTable('stores', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  address: text('address').notNull(),
  city: text('city').notNull(),
  state: text('state').notNull(),
  zip: text('zip'),
  phone: text('phone'),
  whatsapp: text('whatsapp'),
  hours: text('hours'),
  image: text('image'),
  mapUrl: text('map_url'),
  active: boolean('active').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
});

/** Key/value site settings; each key has a Zod schema in `src/lib/validators/settings.ts`. */
export const settings = pgTable('settings', {
  key: text('key').primaryKey(),
  value: jsonb('value').notNull().$type<Record<string, unknown>>(),
  updatedAt: timestamp('updated_at')
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export enum AppointmentStatus {
  New = 'new',
  Confirmed = 'confirmed',
  Completed = 'completed',
  Cancelled = 'cancelled',
}

export const appointmentStatusEnum = pgEnum('appointment_status', [
  AppointmentStatus.New,
  AppointmentStatus.Confirmed,
  AppointmentStatus.Completed,
  AppointmentStatus.Cancelled,
]);

export const appointments = pgTable('appointments', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  preferredDate: text('preferred_date').notNull(),
  preferredTime: text('preferred_time'),
  storeId: integer('store_id').references(() => stores.id, {
    onDelete: 'set null',
  }),
  productSlug: text('product_slug'),
  message: text('message'),
  status: appointmentStatusEnum('status')
    .notNull()
    .default(AppointmentStatus.New),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  read: boolean('read').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const newsletterSubscribers = pgTable('newsletter_subscribers', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});
