import 'server-only';
import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  ilike,
  or,
  sql,
  type SQL,
} from 'drizzle-orm';

import { PublishStatus } from '@/lib/catalog';
import { db } from '@/server/db/client';
import {
  AppointmentStatus,
  appointments,
  categories,
  collections,
  contactMessages,
  homeSections,
  newsletterSubscribers,
  OrderStatus,
  orders,
  pages,
  productRelations,
  products,
  settings,
  stores,
  user,
} from '@/server/db/schema';

// Uncached reads for the admin panel: editors must always see the latest data.

export async function getDashboardStats() {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [
    [productCount],
    [newAppointments],
    [unread],
    [paid],
    recentAppointments,
    recentOrders,
  ] = await Promise.all([
    db.select({ value: count() }).from(products),
    db
      .select({ value: count() })
      .from(appointments)
      .where(eq(appointments.status, AppointmentStatus.New)),
    db
      .select({ value: count() })
      .from(contactMessages)
      .where(eq(contactMessages.read, false)),
    db
      .select({
        value: count(),
        total: sql<number>`coalesce(sum(${orders.totalCents}), 0)::int`,
      })
      .from(orders)
      .where(
        and(eq(orders.status, OrderStatus.Paid), gte(orders.createdAt, since))
      ),
    db
      .select()
      .from(appointments)
      .orderBy(desc(appointments.createdAt))
      .limit(5),
    db.select().from(orders).orderBy(desc(orders.createdAt)).limit(5),
  ]);
  return {
    productCount: productCount.value,
    newAppointments: newAppointments.value,
    unreadMessages: unread.value,
    paidOrders: paid.value,
    revenueCents: paid.total,
    recentAppointments,
    recentOrders,
  };
}

export async function adminListProducts(filters: {
  q?: string;
  status?: string;
  categoryId?: number;
}) {
  const conditions: SQL[] = [];
  if (filters.q) {
    const term = `%${filters.q}%`;
    const search = or(ilike(products.name, term), ilike(products.sku, term));
    if (search) conditions.push(search);
  }
  if (
    filters.status === PublishStatus.Published ||
    filters.status === PublishStatus.Draft
  )
    conditions.push(eq(products.status, filters.status));
  if (filters.categoryId)
    conditions.push(eq(products.categoryId, filters.categoryId));

  return db.query.products.findMany({
    where: conditions.length ? and(...conditions) : undefined,
    orderBy: [desc(products.updatedAt)],
    with: {
      category: { columns: { name: true } },
      images: {
        columns: { url: true },
        orderBy: (i, { asc }) => [asc(i.sortOrder)],
        limit: 1,
      },
      variants: { columns: { priceCents: true, stock: true } },
    },
  });
}

export async function adminGetProduct(id: number) {
  const product = await db.query.products.findFirst({
    where: eq(products.id, id),
    with: {
      variants: { orderBy: (v, { asc }) => [asc(v.sortOrder)] },
      images: { orderBy: (i, { asc }) => [asc(i.sortOrder)] },
    },
  });
  if (!product) return null;
  const relations = await db
    .select()
    .from(productRelations)
    .where(eq(productRelations.productId, id));
  return { ...product, relations };
}

export async function adminProductOptions() {
  const [categoryRows, collectionRows, productRows] = await Promise.all([
    db
      .select({ id: categories.id, name: categories.name })
      .from(categories)
      .orderBy(asc(categories.sortOrder)),
    db
      .select({ id: collections.id, name: collections.name })
      .from(collections)
      .orderBy(asc(collections.sortOrder)),
    db
      .select({ id: products.id, name: products.name, sku: products.sku })
      .from(products)
      .orderBy(asc(products.name)),
  ]);
  return {
    categories: categoryRows,
    collections: collectionRows,
    products: productRows,
  };
}

export async function adminListCategories() {
  return db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      group: categories.group,
      image: categories.image,
      sortOrder: categories.sortOrder,
      showInMenu: categories.showInMenu,
      productCount: sql<number>`(select count(*)::int from ${products} where ${products.categoryId} = ${categories.id})`,
    })
    .from(categories)
    .orderBy(asc(categories.group), asc(categories.sortOrder));
}

export async function adminGetCategory(id: number) {
  const [row] = await db.select().from(categories).where(eq(categories.id, id));
  return row ?? null;
}

export async function adminListCollections() {
  return db
    .select({
      id: collections.id,
      name: collections.name,
      slug: collections.slug,
      image: collections.image,
      sortOrder: collections.sortOrder,
      productCount: sql<number>`(select count(*)::int from ${products} where ${products.collectionId} = ${collections.id})`,
    })
    .from(collections)
    .orderBy(asc(collections.sortOrder));
}

export async function adminGetCollection(id: number) {
  const [row] = await db
    .select()
    .from(collections)
    .where(eq(collections.id, id));
  return row ?? null;
}

export async function adminListHomeSections() {
  return db.select().from(homeSections).orderBy(asc(homeSections.sortOrder));
}

export async function adminGetHomeSection(id: number) {
  const [row] = await db
    .select()
    .from(homeSections)
    .where(eq(homeSections.id, id));
  return row ?? null;
}

export async function adminListPages() {
  return db
    .select({
      id: pages.id,
      title: pages.title,
      slug: pages.slug,
      status: pages.status,
      showInFooter: pages.showInFooter,
      updatedAt: pages.updatedAt,
    })
    .from(pages)
    .orderBy(asc(pages.title));
}

export async function adminGetPage(id: number) {
  const [row] = await db.select().from(pages).where(eq(pages.id, id));
  return row ?? null;
}

export async function adminListStores() {
  return db.select().from(stores).orderBy(asc(stores.sortOrder));
}

export async function adminGetStore(id: number) {
  const [row] = await db.select().from(stores).where(eq(stores.id, id));
  return row ?? null;
}

export async function adminListAppointments(status?: string) {
  const valid = Object.values(AppointmentStatus);
  const where = valid.includes(status as (typeof valid)[number])
    ? eq(appointments.status, status as (typeof valid)[number])
    : undefined;
  return db.query.appointments.findMany({
    where,
    orderBy: [desc(appointments.createdAt)],
    limit: 200,
  });
}

export async function adminListMessages() {
  return db
    .select()
    .from(contactMessages)
    .orderBy(desc(contactMessages.createdAt))
    .limit(200);
}

export async function adminListOrders(status?: string) {
  const valid = Object.values(OrderStatus);
  const where = valid.includes(status as (typeof valid)[number])
    ? eq(orders.status, status as (typeof valid)[number])
    : undefined;
  return db
    .select()
    .from(orders)
    .where(where)
    .orderBy(desc(orders.createdAt))
    .limit(200);
}

export async function adminGetOrder(id: string) {
  return db.query.orders.findFirst({
    where: eq(orders.id, id),
    with: { items: true, payments: true },
  });
}

export async function adminListSubscribers() {
  return db
    .select()
    .from(newsletterSubscribers)
    .orderBy(desc(newsletterSubscribers.createdAt));
}

export async function adminListUsers() {
  return db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    })
    .from(user)
    .orderBy(asc(user.name));
}

export async function adminGetAllSettings() {
  const rows = await db.select().from(settings);
  return Object.fromEntries(rows.map((r) => [r.key, r.value])) as Record<
    string,
    Record<string, unknown>
  >;
}

export async function adminStoreOptions() {
  return db.select({ id: stores.id, name: stores.name }).from(stores);
}
